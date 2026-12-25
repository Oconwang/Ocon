// Import the built-in readline module from Node.js to read keyboard input
const readline = require('readline');

// Create the readline interface connected to console input and output
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Array of vehicle rental prices: name and daily rate in USD
const cars = [
  { name: 'Small Car', price: 45 },
  { name: 'Sedan', price: 60 },
  { name: 'SUV', price: 85 },
  { name: 'Luxury Car', price: 120 },
  { name: 'Van', price: 100 }
];

// Array of optional extra services: name and price in USD
const extras = [
  { name: 'GPS Navigation', price: 10 },
  { name: 'Child Seat', price: 8 },
  { name: 'Insurance', price: 15 }
];

// Global variables to store customer choices and calculated totals
let days = 0;               // Rental duration in days
let carTotal = 0;          // Subtotal for vehicle rental
let extraTotal = 0;        // Subtotal for extra services
let discount = 0;         // Discount amount
let totalNeed = 0;         // Final total amount payable
let paid = 0;            // Total amount paid so far
let carDetails = [];       // Array storing selected vehicle details
let extraDetails = []; // Array storing selected service details


// 1. Ask for rental days (must be an integer greater than 0)
function askDays() {
  rl.question('Enter number of rental days: ', function (input) {
    // Convert input string to a number
    let n = Number(input.trim());

    // Validate that input is a positive integer
    if (input.trim() === '' || isNaN(n) || n <= 0 || n % 1 !== 0) {
      console.log('Invalid days. Please enter an integer greater than 0.');
      askDays(); // Ask again recursively
      return;
    }

    // Save valid rental days
    days = n;
    console.log('');

    // Display vehicle price table
    console.log('Vehicle Daily Rates ');
    for (let i = 0; i < cars.length; i++) {
      console.log((i + 1) + '. ' + cars[i].name + ': $' + cars[i].price + '/day');
    }
    console.log('');

    // Start asking quantities for the first vehicle
    askCar(0);
  });
}

// 2. Ask for the quantity of each vehicle type one by one
function askCar(index) {
  // If all vehicle types have been asked, move to extra services
  if (index >= cars.length) {
    console.log('');
    console.log('Vehicle rental subtotal: $' + carTotal);
    console.log('');
    console.log('Optional Extra Services');
    for (let i = 0; i < extras.length; i++) {
      console.log((i + 1) + '. ' + extras[i].name + ': $' + extras[i].price);
    }
    console.log('');
    askExtra(0); // Start asking extra services
    return;
  }

  // Get the current vehicle object
  let car = cars[index];

  // Ask how many of this vehicle the customer wants
  rl.question('How many [' + car.name + ']? (Enter 0 if not needed): ', function (input) {
    let count = Number(input.trim());

    // Validate non-negative integer
    if (input.trim() === '' || isNaN(count) || count < 0 || count % 1 !== 0) {
      console.log('Invalid quantity. Please enter 0 or a positive integer.');
      askCar(index); // Ask again for the same vehicle
      return;
    }

    // If quantity > 0, calculate cost and save details
    if (count > 0) {
      let money = car.price * count * days; // Cost for this vehicle type
      carTotal = carTotal + money;          // Add to vehicle subtotal
      carDetails.push({
        name: car.name,
        count: count,
        price: car.price,
        money: money
      });
    }

    // Move to the next vehicle type
    askCar(index + 1);
  });
}

// 3. Ask for extra services one by one (1 = yes, 0 = no)
function askExtra(index) {
  // If all extra services have been asked, calculate discount and proceed to payment
  if (index >= extras.length) {
    console.log('');
    console.log('Extra services subtotal: $' + extraTotal);
    console.log('');

    // Discount rule: if vehicle subtotal >= 300 USD, apply 30 USD discount
    if (carTotal >= 300) {
      discount = 30;
      console.log('Vehicle subtotal reached $300, you get a $30 discount!');
    } else {
      discount = 0;
    }

    // Final total = vehicle subtotal + extra services - discount
    totalNeed = carTotal + extraTotal - discount;
    console.log('Final total payable: $' + totalNeed);
    console.log('');

    // Start payment process
    askPay();
    return;
  }

  // Get the current extra service object
  let item = extras[index];

  // Ask whether the customer wants this service
  rl.question('Add [' + item.name + ']? (1 = yes, 0 = no): ', function (input) {
    let ans = input.trim();

    // Only allow '0' or '1'
    if (ans !== '0' && ans !== '1') {
      console.log('Please enter 1 or 0 only.');
      askExtra(index); // Ask again for the same service
      return;
    }

    // If 1, add price and record the service
    if (ans === '1') {
      extraTotal = extraTotal + item.price;
      extraDetails.push({
        name: item.name,
        price: item.price
      });
    }

    // Move to the next extra service
    askExtra(index + 1);
  });
}

// 4. Payment validation (ask for another payment if insufficient)
function askPay() {
  // Calculate remaining amount due
  let left = totalNeed - paid;

  // Keep asking until payment is sufficient
  rl.question('Enter payment amount (remaining $' + left + '): ', function (input) {
    let money = Number(input.trim());

    // Payment must be a number greater than 0
    if (input.trim() === '' || isNaN(money) || money <= 0) {
      console.log('Invalid payment amount. Please enter a number greater than 0.');
      askPay();
      return;
    }

    // Add this payment to total paid
    paid = paid + money;

    // If still insufficient, ask for another payment
    if (paid < totalNeed) {
      console.log('Insufficient payment! You still owe $' + (totalNeed - paid) + '. Please pay the remaining amount.');
      askPay();
    } else {
      // Payment is enough, print the detailed receipt
      printBill();
    }
  });
}

// 5. Print detailed rental receipt
function printBill() {
  // Calculate change
  let change = paid - totalNeed;

  console.log('');
  console.log(' rental receipt ');
  console.log('rental days: ' + days + ' days');

  // Print selected vehicles
  console.log(' vehicle details ');
  for (let i = 0; i < carDetails.length; i++) {
    let c = carDetails[i];
    console.log(c.name + ' x ' + c.count + ' @ $' + c.price + '/day = $' + c.money);
  }

  // Print selected extra services
  console.log('extra services ');
  if (extraDetails.length === 0) {
    console.log('None');
  } else {
    for (let i = 0; i < extraDetails.length; i++) {
      let e = extraDetails[i];
      console.log(e.name + ': $' + e.price);
    }
  }

  // Print summary
  console.log(' summary ');
  console.log('vehicle rental: $' + carTotal);
  console.log('service fees:   $' + extraTotal);
  console.log('discount:      -$' + discount);
  console.log('total payable:  $' + totalNeed);
  console.log('total paid:     $' + paid);
  console.log('change:         $' + change);
  console.log('=========================================================================================================');

  // Close readline interface when the program ends
  rl.close();
}

// Start the program by asking for rental days
askDays();