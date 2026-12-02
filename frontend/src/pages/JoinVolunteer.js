import React, { useState } from 'react';
import { api } from '../api/api';

function JoinVolunteer() {
  const [form, setForm] = useState({ userId: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/volunteers', form);
      setMessage('Joined as volunteer!');
      setForm({ userId: '' });
    } catch {
      setMessage('Failed to join as volunteer');
    }
  };

  return (
    <div className="container">
      <h2>Join as Volunteer</h2>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-2" name="userId" value={form.userId} onChange={handleChange} placeholder="User ID" required />
        <button className="btn btn-primary" type="submit">Join</button>
      </form>
      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}

export default JoinVolunteer;
