import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Expense } from '../../types';
import { Wallet, Plus, Trash2, Calendar, DollarSign, CheckCircle2 } from 'lucide-react';

export const ExpensesModule: React.FC = () => {
  const { expenses, addExpense, deleteExpense } = useApp();

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Logística');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState(0);
  const [observations, setObservations] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const categories = ['Logística', 'Marketing', 'Insumos', 'Servicios Básicos', 'Alquiler', 'Personal', 'Otros'];

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amount <= 0) return;

    await addExpense({
      date,
      category,
      description,
      amount: Number(amount),
      observations
    });

    setDescription('');
    setAmount(0);
    setObservations('');
    setSuccessMsg('Gasto registrado con éxito.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#173F35]">Control de Gastos Operativos</h3>
          <p className="text-xs text-gray-500">Registre egresos adicionales para calcular con precisión la utilidad neta del negocio.</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-gray-500 uppercase">Total Gastos</p>
          <h4 className="text-2xl font-bold text-red-600">${totalExpenses.toFixed(2)}</h4>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid: Form + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] space-y-4">
          <h4 className="text-base font-bold text-[#173F35]">Registrar Nuevo Gasto</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Fecha</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción *</label>
              <input
                type="text"
                required
                placeholder="Ej. Publicidad Facebook Ads"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Monto ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Observaciones</label>
              <input
                type="text"
                placeholder="Notas adicionales"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#173F35] hover:bg-[#112d26] text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition shadow-md flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar Gasto</span>
            </button>
          </form>
        </div>

        {/* Expenses List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h4 className="text-base font-bold text-[#173F35]">Historial de Egresos Operativos</h4>
            <span className="text-xs text-gray-500">{expenses.length} registros</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F3EB] text-[#173F35] border-b border-[#DCE5D8]">
                  <th className="p-3.5 font-semibold">Fecha</th>
                  <th className="p-3.5 font-semibold">Categoría</th>
                  <th className="p-3.5 font-semibold">Descripción</th>
                  <th className="p-3.5 font-semibold">Monto</th>
                  <th className="p-3.5 font-semibold">Observaciones</th>
                  <th className="p-3.5 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.map(expense => (
                  <tr key={expense.id} className="hover:bg-[#F5F3EB]/30 transition">
                    <td className="p-3.5 font-mono text-gray-600">{expense.date}</td>
                    <td className="p-3.5 font-bold text-[#737A45]">{expense.category}</td>
                    <td className="p-3.5 font-medium text-gray-800">{expense.description}</td>
                    <td className="p-3.5 font-bold text-red-600">${expense.amount.toFixed(2)}</td>
                    <td className="p-3.5 text-gray-500">{expense.observations || '-'}</td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => deleteExpense(expense.id)}
                        className="p-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
