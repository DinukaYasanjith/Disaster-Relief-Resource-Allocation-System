import React, { useState } from 'react';
// If using fetch, remove this line: import { api } from '../api/api';

function CreateShelter() {
  const [form, setForm] = useState({ name: '', location: '', capacity: '' });
  const [message, setMessage] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      // If you use api.js with axios:
      // await api.post('/shelters', form);

      // Or just use fetch:
      await fetch('http://localhost:5000/api/shelters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      setMessage('Shelter added!');
      setForm({ name: '', location: '', capacity: '' });
    } catch {
      setMessage('Failed to add shelter');
    }
  };

  return (
    <div className="container">
      <h2>Add Shelter</h2>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-2" name="name" value={form.name} onChange={handleChange} placeholder="Shelter Name" required />
        <input className="form-control mb-2" name="location" value={form.location} onChange={handleChange} placeholder="Location" required />
        <input className="form-control mb-2" name="capacity" value={form.capacity} onChange={handleChange} placeholder="Capacity" required />
        <button className="btn btn-primary" type="submit">Add</button>
      </form>
      {message && <p className="mt-2">{message}</p>}
    </div>
  );
}

export default CreateShelter;
