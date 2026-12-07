import { useEffect, useState } from "react";
import axios from 'axios';
import Cars from './cars';

const Read = () => {
  const [myCars, setCars] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:4000/api/cars')
      .then((response) => setCars(response.data.myArray))
      .catch((error) => console.log(error));
  }, []);

  return (
    <div className="legacy-cars-page">
      <h1>Featured Cars</h1>
      <Cars myCars={myCars} />
    </div>
  );
}

export default Read;