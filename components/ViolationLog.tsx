
import React from 'react';
import { Violation } from '../types';

interface ViolationLogProps {
  logs: Violation[];
}

const ViolationLog: React.FC<ViolationLogProps> = ({ logs }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in duration-500">
      <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Safety Violation Audit Log</h2>
        <div className="flex gap-2">
          <button className="text-slate-500 text-sm font-medium hover:text-slate-800 px-3 py-1 rounded-md bg-slate-50">Filter</button>
          <button className="text-slate-500 text-sm font-medium hover:text-slate-800 px-3 py-1 rounded-md bg-slate-50">Export PDF</button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
            <tr>
              <th className="px-8 py-4">Timestamp</th>
              <th className="px-8 py-4">Violation Type</th>
              <th className="px-8 py-4">Severity</th>
              <th className="px-8 py-4">Description</th>
              <th className="px-8 py-4">Status</th>
              <th className="px-8 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-8 py-20 text-center text-slate-400">
                  <span className="text-3xl block mb-2">📋</span>
                  No violations logged yet. System is clear.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-4 text-sm text-slate-500">{log.timestamp}</td>
                  <td className="px-8 py-4 font-bold text-slate-800">{log.type}</td>
                  <td className="px-8 py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      log.severity === 'High' ? 'bg-red-100 text-red-600' : 
                      log.severity === 'Medium' ? 'bg-amber-100 text-amber-600' : 
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {log.severity}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-sm text-slate-500 max-w-xs truncate">{log.description}</td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        log.status === 'Resolved' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}></div>
                      <span className="text-xs font-medium text-slate-600">{log.status}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 text-right">
                    <button className="text-orange-500 text-sm font-bold hover:underline">View Detail</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ViolationLog;
