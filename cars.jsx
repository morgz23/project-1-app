import CarItem from './carItem';

const Cars = ({ myCars }) => {
  return (
    <div className="car-card-grid">
      {myCars.map((car) => (
        <CarItem car={car} key={car.id} />
      ))}
    </div>
  );
}

export default Cars;