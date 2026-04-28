import { create } from 'zustand';
import api from '../api';

const useMasterStore = create((set) => ({
    products: [],
    machines: [],
    shifts: [],
    problems: [],
    technicians: [],
    fetchMasterData: async () => {
        try {
            const [prodRes, machRes, shiftRes, probRes, techRes] = await Promise.all([
                api.get('/master/products'),
                api.get('/master/machines'),
                api.get('/master/shifts'),
                api.get('/master/problems'),
                api.get('/master/technicians')
            ]);
            set({
                products: prodRes.data,
                machines: machRes.data,
                shifts: shiftRes.data,
                problems: probRes.data,
                technicians: techRes.data
            });
        } catch (error) {
            console.error('Failed to fetch master data', error);
        }
    }
}));

export default useMasterStore;
