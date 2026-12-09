const express = require('express');
const app = express();
const port = 4000;

const cors = require('cors');
app.use(cors());

app.use(function (req, res, next) {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

const bodyParser = require('body-parser');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.get('/api/cars', (req, res) => {
  const myCars = [
    {
      id: 'car-1',
      make: 'Porsche',
      model: '911 Carrera',
      year: '1987',
      category: 'Classics',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'car-2',
      make: 'BMW',
      model: 'M3 Competition',
      year: '2024',
      category: 'Modern',
      image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85'
    },
    {
      id: 'car-3',
      make: 'Mercedes-Benz',
      model: '300 SL',
      year: '1955',
      category: 'Classics',
      image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85'
    }
  ]
  res.json({ myArray: myCars })
})

app.post('/api/cars', (req, res) => {
  console.log(req.body)
  res.send('POST request to the cars endpoint')
})


app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});