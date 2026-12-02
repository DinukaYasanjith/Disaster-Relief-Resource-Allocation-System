import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Users() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');

  const fetchUsers = async () => {
    const res = await fetch('http://localhost:5000/api/users');
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      const res = await fetch(`http://localhost:5000/api/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessage('User deleted!');
        fetchUsers();
      } else {
        setMessage('Delete failed');
      }
    }
  };

  return (
    <div className="container mt-3">
      <h2>All Users</h2>
      {message && <div className="alert alert-info">{message}</div>}
      <Link className="btn btn-primary mb-2" to="/create-user">Add User</Link>
      <table className="table">
        <thead>
          <tr>
            <th>Username</th><th>Email</th><th>Role</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>
                <Link className="btn btn-warning btn-sm me-2" to={`/edit-user/${u._id}`}>Edit</Link>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Users;
