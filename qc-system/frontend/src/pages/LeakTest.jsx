import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Save } from 'lucide-react';
import useMasterStore from '../store/masterStore';
import api from '../api';

const LeakTest = () => {
    const { fetchMasterData, products, machines, shifts } = useMasterStore();
    
    const [formData, setFormData] = useState({
        date: format(new Date(), 'yyyy-MM-dd'),
        shift_id: '',
        machine_id: '',
        product_id: '',
        sequence: 1,
        check_time: format(new Date(), 'HH:mm'),
        result: 'OK'
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchMasterData();
    }, [fetchMasterData]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage('');

        try {
            await api.post('/leak-tests', formData);
            setMessage('Data Leak Test berhasil disimpan!');
            // Auto increment sequence for convenience
            setFormData(prev => ({
                ...prev,
                sequence: parseInt(prev.sequence) + 1,
                check_time: format(new Date(), 'HH:mm')
            }));
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Gagal menyimpan data');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Input Leak Test</h2>

            {message && (
                <div className={`p-4 mb-6 rounded-lg ${message.includes('berhasil') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Shift</label>
                        <select
                            name="shift_id"
                            value={formData.shift_id}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">Pilih Shift...</option>
                            {shifts.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Mesin</label>
                        <select
                            name="machine_id"
                            value={formData.machine_id}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">Pilih Mesin...</option>
                            {machines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Produk</label>
                        <select
                            name="product_id"
                            value={formData.product_id}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">Pilih Produk...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-6 pt-4 border-t border-gray-100">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cek Ke-</label>
                        <input
                            type="number"
                            name="sequence"
                            min="1"
                            value={formData.sequence}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none bg-gray-50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Jam Cek</label>
                        <input
                            type="time"
                            name="check_time"
                            value={formData.check_time}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Hasil</label>
                        <select
                            name="result"
                            value={formData.result}
                            onChange={handleChange}
                            required
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-offset-1 outline-none font-medium ${formData.result === 'OK' ? 'border-green-300 text-green-700 focus:ring-green-500 bg-green-50' : 'border-red-300 text-red-700 focus:ring-red-500 bg-red-50'}`}
                        >
                            <option value="OK">OK</option>
                            <option value="NG">NG (Not Good)</option>
                        </select>
                    </div>
                </div>

                <div className="flex justify-end pt-6 mt-6 border-t border-gray-100">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors font-medium ${isSubmitting ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                        <Save size={18} className="mr-2" />
                        {isSubmitting ? 'Menyimpan...' : 'Simpan Leak Test'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LeakTest;
