import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, Save } from 'lucide-react';
import useMasterStore from '../store/masterStore';
import api from '../api';

const QcInput = () => {
    const { fetchMasterData, products, machines, shifts, problems, technicians } = useMasterStore();
    
    const [formData, setFormData] = useState({
        date: format(new Date(), 'yyyy-MM-dd'),
        shift_id: '',
        machine_id: '',
        product_id: '',
        problems: []
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchMasterData();
    }, [fetchMasterData]);

    const handleHeaderChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addProblemRow = () => {
        setFormData({
            ...formData,
            problems: [
                ...formData.problems,
                { problem_id: '', quantity: 1, report_time: '', setting_time: 0, technician_id: '', note: '' }
            ]
        });
    };

    const removeProblemRow = (index) => {
        const newProblems = [...formData.problems];
        newProblems.splice(index, 1);
        setFormData({ ...formData, problems: newProblems });
    };

    const handleProblemChange = (index, field, value) => {
        const newProblems = [...formData.problems];
        newProblems[index][field] = value;
        setFormData({ ...formData, problems: newProblems });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage('');

        try {
            await api.post('/qc', formData);
            setMessage('Data QC berhasil disimpan!');
            // Reset form
            setFormData({
                date: format(new Date(), 'yyyy-MM-dd'),
                shift_id: '',
                machine_id: '',
                product_id: '',
                problems: []
            });
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Gagal menyimpan data');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Input Data QC</h2>

            {message && (
                <div className={`p-4 mb-6 rounded-lg ${message.includes('berhasil') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* Header Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 bg-gray-50 p-4 rounded-lg">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal</label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleHeaderChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Shift</label>
                        <select
                            name="shift_id"
                            value={formData.shift_id}
                            onChange={handleHeaderChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">Pilih Shift...</option>
                            {shifts.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Mesin</label>
                        <select
                            name="machine_id"
                            value={formData.machine_id}
                            onChange={handleHeaderChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">Pilih Mesin...</option>
                            {machines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Produk</label>
                        <select
                            name="product_id"
                            value={formData.product_id}
                            onChange={handleHeaderChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                        >
                            <option value="">Pilih Produk...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* Problems Section */}
                <div className="mb-6 flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-800">Daftar Problem</h3>
                    <button
                        type="button"
                        onClick={addProblemRow}
                        className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                    >
                        <Plus size={16} className="mr-2" />
                        Tambah Problem
                    </button>
                </div>

                <div className="space-y-4 mb-8">
                    {formData.problems.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                            Tidak ada problem. Klik "Tambah Problem" jika ada kendala.
                        </div>
                    ) : (
                        formData.problems.map((problem, index) => (
                            <div key={index} className="flex flex-wrap gap-4 items-end p-4 border border-gray-200 rounded-lg bg-white relative group">
                                <div className="flex-1 min-w-[200px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Jenis Problem</label>
                                    <select
                                        value={problem.problem_id}
                                        onChange={(e) => handleProblemChange(index, 'problem_id', e.target.value)}
                                        required
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    >
                                        <option value="">Pilih...</option>
                                        {problems.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </div>
                                <div className="w-24">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Jumlah</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={problem.quantity}
                                        onChange={(e) => handleProblemChange(index, 'quantity', e.target.value)}
                                        required
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <div className="w-32">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Jam Report</label>
                                    <input
                                        type="time"
                                        value={problem.report_time}
                                        onChange={(e) => handleProblemChange(index, 'report_time', e.target.value)}
                                        required
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <div className="w-32">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Setting (menit)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={problem.setting_time}
                                        onChange={(e) => handleProblemChange(index, 'setting_time', e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <div className="flex-1 min-w-[150px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Teknisi</label>
                                    <select
                                        value={problem.technician_id}
                                        onChange={(e) => handleProblemChange(index, 'technician_id', e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    >
                                        <option value="">Pilih...</option>
                                        {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                </div>
                                <div className="flex-1 min-w-[200px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Keterangan</label>
                                    <input
                                        type="text"
                                        value={problem.note}
                                        onChange={(e) => handleProblemChange(index, 'note', e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeProblemRow(index)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                    title="Hapus"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-200">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors font-medium ${isSubmitting ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                        <Save size={18} className="mr-2" />
                        {isSubmitting ? 'Menyimpan...' : 'Simpan Data'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default QcInput;
