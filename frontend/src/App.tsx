import { useState, useEffect } from 'react';
import {
    LineChart, Line,
    XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer
} from "recharts";

interface MetalData {
    currency: string;
    value: number;
    time: number;
    date: Date;
}

export default function App() {
    const [data, setData] = useState<MetalData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await fetch('http://localhost:3002/metal-json/history/XAG');
                if (!resp.ok) throw new Error(`HTTP error! status: ${resp.status}`);
                const json: Omit<MetalData, 'date'>[] = await resp.json();
                if (!Array.isArray(json)) throw new Error('Unexpected data format');
                const processed: MetalData[] = json.map(item => ({
                    ...item,
                    date: new Date(item.time)
                })).sort((a, b) => a.date.getTime() - b.date.getTime());
                setData(processed);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
    if (error) return <div style={{ padding: 20, color: 'red' }}>Error: {error}</div>;

    return (
        <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
            <h1>XAG Price History</h1>

            <div style={{ marginTop: 30, marginBottom: 30, height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={date => new Date(date).toLocaleDateString()} />
                        <YAxis />
                        <Tooltip labelFormatter={val => new Date(val).toLocaleString()} />
                        <Legend />
                        <Line type="monotone" dataKey="value" name="XAG Value" stroke="#8884d8" dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead>
                <tr style={{ backgroundColor: '#f0f0f0' }}>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>Date</th>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>Value</th>
                    <th style={{ border: '1px solid #ddd', padding: 8 }}>Currency</th>
                </tr>
                </thead>
                <tbody>
                {data.map((item, idx) => (
                    <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                        <td style={{ border: '1px solid #ddd', padding: 8 }}>{item.date.toLocaleString()}</td>
                        <td style={{ border: '1px solid #ddd', padding: 8 }}>{item.value}</td>
                        <td style={{ border: '1px solid #ddd', padding: 8 }}>{item.currency}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}