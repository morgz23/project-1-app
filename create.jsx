import { useState } from "react";
import axios from 'axios';

function Create() {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [image, setImage] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const car = { make, model, year, image };

    axios.post('http://localhost:4000/api/cars', car)
      .then((res) => console.log(res.data))
      .catch((err) => console.log(err));
  };

  return (
    <div>
      <h2>Add a Car</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Make:</label>
          <input type="text" className="form-control" value={make} onChange={(e) => setMake(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Model:</label>
          <input type="text" className="form-control" value={model} onChange={(e) => setModel(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Year:</label>
          <input type="text" className="form-control" value={year} onChange={(e) => setYear(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Image URL:</label>
          <input type="text" className="form-control" value={image} onChange={(e) => setImage(e.target.value)} required />
        </div>
        <input type="submit" value="Add Car" />
      </form>
    </div>
  );
}

export default Create;