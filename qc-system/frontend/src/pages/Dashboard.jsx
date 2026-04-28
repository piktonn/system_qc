import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Package, AlertTriangle, Beaker, FileText } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
    const [stats, setStats] = useState({
        total_production: 0,
        total_problems: 0,
        total_ng_leaks: 0,
        total_reports: 0
    });
    const [charts, setCharts] = useState({
        problemPerMachine: [],
        problemPerProduct: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, chartsRes] = await Promise.all([
                    api.get('/dashboard/stats'),
                    api.get('/dashboard/charts')
                ]);
                setStats(statsRes.data);
                
                // Ensure values from DB (often returned as strings from SUM()) are converted to Numbers
                const formattedCharts = {
                    problemPerMachine: chartsRes.data.problemPerMachine.map(item => ({
                        ...item,
                        value: Number(item.value)
                    })),
                    problemPerProduct: chartsRes.data.problemPerProduct.map(item => ({
                        ...item,
                        value: Number(item.value)
                    }))
                };
                
                setCharts(formattedCharts);
            } catch (error) {
                console.error('Error fetching dashboard data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    if (loading) return <div className="flex items-center justify-center h-full">Loading...</div>;

    const statCards = [
        { title: 'Total Problem QC', value: stats.total_problems, icon: <AlertTriangle size={24} className="text-yellow-600" />, bg: 'bg-yellow-100' },
        { title: 'Leak Test (NG)', value: stats.total_ng_leaks, icon: <Beaker size={24} className="text-red-600" />, bg: 'bg-red-100' },
        { title: 'Total Laporan', value: stats.total_reports, icon: <FileText size={24} className="text-green-600" />, bg: 'bg-green-100' },
    ];

    return (
        <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {statCards.map((card, index) => (
                    <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
                        <div className={`p-4 rounded-lg ${card.bg} mr-4`}>
                            {card.icon}
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">{card.title}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{Number(card.value).toLocaleString()}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bar Chart - Problem per Machine */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Problem per Mesin</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={charts.problemPerMachine}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip cursor={{fill: 'transparent'}} />
                                <Legend />
                                <Bar dataKey="value" name="Total Problem" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart - Problem per Product */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Problem per Produk</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={charts.problemPerProduct}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {charts.problemPerProduct.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
