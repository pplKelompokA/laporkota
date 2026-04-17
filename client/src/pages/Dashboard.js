import React, { useEffect, useState } from "react";
import axios from "axios";

const Dashboard = () => {
  const [data, setData] = useState({
    users: 0,
    reports: 0,
    status: []
  });

  useEffect(() => {
    axios.get("http://localhost:5000/api/dashboard/stats")
      .then(res => {
        setData(res.data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Dashboard Admin</h1>

      <h3>Total User: {data.users}</h3>
      <h3>Total Laporan: {data.reports}</h3>

      <h3>Status Laporan:</h3>
      <ul>
        {data.status.map((item, index) => (
          <li key={index}>
            {item.status} : {item.jumlah}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;