import Card from 'react-bootstrap/Card';

const CarItem = ({ car }) => {
  return (
    <Card className="text-center car-card">
      <Card.Body>
        <Card.Title>{car.make} {car.model}</Card.Title>
        <img src={car.image} alt={`${car.year} ${car.make} ${car.model}`} className="car-card-image" />
      </Card.Body>
      <Card.Footer className="text-muted">{car.year} · {car.category}</Card.Footer>
    </Card>
  );
}

export default CarItem;