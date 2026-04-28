import { useState, useEffect } from 'react';
import { Search, Filter, Beaker, ClipboardList } from 'lucide-react';
import { format } from 'date-fns';
import api from '../api';

const Monitoring = () => {
    const [activeTab, setActiveTab] = useState('qc'); // 'qc' or 'leak'
    const [reports, setReports] = useState([]);
    const [leakTests, setLeakTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterMachine, setFilterMachine] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [qcRes, leakRes] = await Promise.all([
                    api.get('/qc'),
                    api.get('/leak-tests')
                ]);
                setReports(qcRes.data);
                setLeakTests(leakRes.data);
            } catch (error) {
                console.error('Error fetching data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Extract unique machines for filter
    const machines = [...new Set([...reports.map(r => r.machine_name), ...leakTests.map(l => l.machine_name)])];

    const filterData = (data) => data.filter(item => {
        const matchesSearch = item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              item.machine_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesMachine = filterMachine ? item.machine_name === filterMachine : true;
        return matchesSearch && matchesMachine;
    });

    const filteredReports = filterData(reports);
    const filteredLeakTests = filterData(leakTests);

    if (loading) return <div className="flex items-center justify-center h-full">Loading...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center mb-6 gap-4">
                <div className="flex space-x-2">
                    <button
                        onClick={() => setActiveTab('qc')}
                        className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'qc' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <ClipboardList size={18} className="mr-2" />
                        Data QC Problem
                    </button>
                    <button
                        onClick={() => setActiveTab('leak')}
                        className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === 'leak' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <Beaker size={18} className="mr-2" />
                        Data Leak Test
                    </button>
                </div>
                
                <div className="flex space-x-4 w-full md:w-auto">
                    {/* Search */}
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Cari produk / mesin..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                    
                    {/* Filter */}
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Filter className="h-4 w-4 text-gray-400" />
                        </div>
                        <select
                            value={filterMachine}
                            onChange={(e) => setFilterMachine(e.target.value)}
                            className="block w-full pl-10 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white"
                        >
                            <option value="">Semua Mesin</option>
                            {machines.map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                {activeTab === 'qc' ? (
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Tanggal / Shift</th>
                                <th className="px-6 py-3">Mesin</th>
                                <th className="px-6 py-3">Produk</th>
                                <th className="px-6 py-3">Inspector</th>
                                <th className="px-6 py-3 rounded-tr-lg">Detail Problem</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredReports.map((report) => (
                                <tr key={report.id} className="bg-white border-b border-gray-100 hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {format(new Date(report.production_date), 'dd MMM yyyy')}
                                        <div className="text-xs text-gray-500 mt-1">{report.shift_name}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded border border-blue-200">
                                            {report.machine_name}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{report.product_name}</td>
                                    <td className="px-6 py-4">{report.inspector_name}</td>
                                    <td className="px-6 py-4">
                                        {report.details && report.details.length > 0 ? (
                                            <ul className="space-y-2">
                                                {report.details.map(detail => (
                                                    <li key={detail.id} className="text-xs flex items-start">
                                                        <span className="w-2 h-2 mt-1 mr-2 bg-red-400 rounded-full flex-shrink-0"></span>
                                                        <div>
                                                            <span className="font-medium text-gray-700">{detail.problem_name}</span> 
                                                            <span className="text-gray-500"> ({detail.quantity} pcs)</span>
                                                            {detail.note && <div className="text-gray-400 italic mt-0.5">"{detail.note}"</div>}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <span className="text-green-600 bg-green-50 px-2 py-1 rounded-md text-xs font-medium border border-green-200">Tidak ada problem</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredReports.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        Data tidak ditemukan
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : (
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 rounded-tl-lg">Tanggal / Shift</th>
                                <th className="px-6 py-3">Waktu Cek</th>
                                <th className="px-6 py-3">Mesin</th>
                                <th className="px-6 py-3">Produk</th>
                                <th className="px-6 py-3">Inspector</th>
                                <th className="px-6 py-3 rounded-tr-lg">Hasil Test</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLeakTests.map((test) => (
                                <tr key={test.id} className="bg-white border-b border-gray-100 hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {format(new Date(test.production_date), 'dd MMM yyyy')}
                                        <div className="text-xs text-gray-500 mt-1">{test.shift_name}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-medium text-gray-900">{test.check_time.substring(0, 5)}</span>
                                        <div className="text-xs text-gray-500 mt-1">Cek ke-{test.sequence}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded border border-blue-200">
                                            {test.machine_name}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{test.product_name}</td>
                                    <td className="px-6 py-4">{test.inspector_name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${test.result === 'OK' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                            {test.result}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredLeakTests.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        Data tidak ditemukan
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default Monitoring;
