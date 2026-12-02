import React, { useState } from 'react';
import { api } from '../api/api';

function CreateDonation() {
  const [form, setForm] = useState({ amount: '', userId: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/donations', form);
      setMessage('Donation submitted!');
      setForm({ amount: '', userId: '' });
    } catch {
      setMessage('Failed to donate');
    }
  };

  return (
    <div className="container">
      <h2>Make a Donation</h2>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-2" name="userId" value={form.userId} onChange={handleChange} placeholder="User ID" required />
        <input className="form-control mb-2" name="amount" value={form.amount} onChange={handleChange} placeholder="Amount" required />
        <button className="btn btn-primary" type="submit">Donate</button>
      </form>
      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}

export default CreateDonation;
