// import React, { useState, useEffect, useMemo } from 'react';
// import './App.css';

// const EquipmentApp = () => {
//   const [items, setItems] = useState([]);
//   const [formData, setFormData] = useState({ id: null, name: '', category: '', status: 'Available' });
//   const [search, setSearch] = useState('');
//   const [isEditing, setIsEditing] = useState(false);

//   useEffect(() => {
//     const savedData = localStorage.getItem('pro_equipment_data');
//     if (savedData) setItems(JSON.parse(savedData));
//   }, []);

//   useEffect(() => {
//     localStorage.setItem('pro_equipment_data', JSON.stringify(items));
//   }, [items]);

//   const filteredItems = useMemo(() => {
//     return items.filter(item => 
//       item.name.toLowerCase().includes(search.toLowerCase())
//     );
//   }, [search, items]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!formData.name || !formData.category) return alert("Please fill all fields");

//     if (isEditing) {
//       setItems(items.map(item => (item.id === formData.id ? formData : item)));
//       setIsEditing(false);
//     } else {
//       setItems([...items, { ...formData, id: Date.now() }]);
//     }
//     setFormData({ id: null, name: '', category: '', status: 'Available' });
//   };

//   return (
//     <div className="app-container">
//       <header className="header">
//         <h1>Equipment Hub</h1>
//         <p>Resource Management & Interactive Inventory</p>
//       </header>

//       <div className="search-container">
//         <input 
//           type="text" 
//           className="search-input"
//           placeholder="🔍 Search inventory by item name..." 
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//         />
//       </div>

//       <section className="form-card">
//         <h3>{isEditing ? "✨ Update Resource" : "➕ Register New Resource"}</h3>
//         <form onSubmit={handleSubmit} className="form-group">
//           <input 
//             type="text" className="input-field" placeholder="Item Name" 
//             value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
//           />
//           <select 
//             className="select-field" value={formData.category} 
//             onChange={(e) => setFormData({...formData, category: e.target.value})}
//           >
//             <option value="">Category</option>
//             <option value="Audio/Visual">Audio/Visual</option>
//             <option value="Mechanical">Mechanical</option>
//             <option value="Computing">Computing</option>
//           </select>
//           <select 
//             className="select-field" value={formData.status} 
//             onChange={(e) => setFormData({...formData, status: e.target.value})}
//           >
//             <option value="Available">Available</option>
//             <option value="Borrowed">Borrowed</option>
//           </select>
//           <button type="submit" className="btn-submit">
//             {isEditing ? "Save Changes" : "Add Item"}
//           </button>
//         </form>
//       </section>

//       <section className="table-container">
//         <table>
//           <thead>
//             <tr>
//               <th>Resource Name</th>
//               <th>Category</th>
//               <th>Status</th>
//               <th style={{ textAlign: 'right' }}>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredItems.map(item => (
//               <tr key={item.id}>
//                 <td><strong>{item.name}</strong></td>
//                 <td>{item.category}</td>
//                 <td>
//                   <span className={`badge ${item.status === 'Available' ? 'badge-available' : 'badge-borrowed'}`}>
//                     {item.status}
//                   </span>
//                 </td>
//                 <td style={{ textAlign: 'right' }}>
//                   <button className="btn-edit" onClick={() => { setFormData(item); setIsEditing(true); }}>Edit</button>
//                   <button className="btn-delete" onClick={() => setItems(items.filter(i => i.id !== item.id))}>Delete</button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         {filteredItems.length === 0 && <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No items match your search.</p>}
//       </section>
//     </div>
//   );
// };

// export default EquipmentApp;

import React, { useState, useEffect, useMemo } from 'react';
import './App.css';
// Import Firebase functions
import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot 
} from 'firebase/firestore';

const EquipmentApp = () => {
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState({ id: null, name: '', category: '', status: 'Available' });
  const [search, setSearch] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // 1. READ: Real-time listener to fetch data from Firebase
  useEffect(() => {
    // Connect to the 'equipment' collection
    const unsubscribe = onSnapshot(collection(db, "equipment"), (snapshot) => {
      const equipmentList = snapshot.docs.map(doc => ({
        id: doc.id, // Firebase gives a unique string ID
        ...doc.data()
      }));
      setItems(equipmentList);
    });

    // Cleanup listener when component unmounts
    return () => unsubscribe();
  }, []);

  // Filter logic (Same as before)
  const filteredItems = useMemo(() => {
    return items.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, items]);

  // 2. CREATE & UPDATE Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category) return alert("Please fill all fields");

    try {
      if (isEditing) {
        // UPDATE Existing Item in Firebase
        const itemRef = doc(db, "equipment", formData.id);
        await updateDoc(itemRef, {
          name: formData.name,
          category: formData.category,
          status: formData.status
        });
        setIsEditing(false);
      } else {
        // CREATE New Item in Firebase
        // Note: We don't need to pass an ID, Firebase creates one automatically
        await addDoc(collection(db, "equipment"), {
          name: formData.name,
          category: formData.category,
          status: formData.status
        });
      }
      // Clear form
      setFormData({ id: null, name: '', category: '', status: 'Available' });
    } catch (error) {
      console.error("Error adding/updating document: ", error);
      alert("Error saving data");
    }
  };

  // 3. DELETE Handler
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this resource?")) {
      try {
        await deleteDoc(doc(db, "equipment", id));
      } catch (error) {
        console.error("Error deleting document: ", error);
      }
    }
  };

  // Helper to load data into form for editing
  const handleEditClick = (item) => {
    setFormData(item);
    setIsEditing(true);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Equipment Hub</h1>
        <p>Resource Management & Interactive Inventory</p>
      </header>

      <div className="search-container">
        <input 
          type="text" 
          className="search-input"
          placeholder="🔍 Search inventory by item name..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <section className="form-card">
        <h3>{isEditing ? "✨ Update Resource" : "➕ Register New Resource"}</h3>
        <form onSubmit={handleSubmit} className="form-group">
          <input 
            type="text" className="input-field" placeholder="Item Name" 
            value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
          <select 
            className="select-field" value={formData.category} 
            onChange={(e) => setFormData({...formData, category: e.target.value})}
          >
            <option value="">Category</option>
            <option value="Audio/Visual">Audio/Visual</option>
            <option value="Mechanical">Mechanical</option>
            <option value="Computing">Computing</option>
          </select>
          <select 
            className="select-field" value={formData.status} 
            onChange={(e) => setFormData({...formData, status: e.target.value})}
          >
            <option value="Available">Available</option>
            <option value="Borrowed">Borrowed</option>
          </select>
          <button type="submit" className="btn-submit">
            {isEditing ? "Save Changes" : "Add Item"}
          </button>
        </form>
      </section>

      <section className="table-container">
        <table>
          <thead>
            <tr>
              <th>Resource Name</th>
              <th>Category</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map(item => (
              <tr key={item.id}>
                <td><strong>{item.name}</strong></td>
                <td>{item.category}</td>
                <td>
                  <span className={`badge ${item.status === 'Available' ? 'badge-available' : 'badge-borrowed'}`}>
                    {item.status}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-edit" onClick={() => handleEditClick(item)}>Edit</button>
                  <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredItems.length === 0 && <p style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No items match your search.</p>}
      </section>
    </div>
  );
};

export default EquipmentApp;