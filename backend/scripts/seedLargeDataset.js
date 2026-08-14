const pool = require("../config/db");

const cropNames = [
  "Wheat",
  "Rice",
  "Tomato",
  "Maize",
  "Potato",
  "Onion",
  "Sugarcane",
  "Cotton",
  "Soybean",
  "Groundnut",
  "Barley",
  "Millet",
  "Banana",
  "Apple",
  "Mango",
  "Chili",
  "Lentil",
  "Peas",
  "Coriander",
  "Sesame",
  "Sunflower",
  "Mustard",
  "Okra",
  "Cabbage",
  "Spinach",
  "Pumpkin",
  "Carrot",
  "Brinjal",
  "Cucumber",
  "Watermelon",
  "Pumpkin",
  "Melon",
  "Ginger",
  "Turmeric",
  "Garlic",
  "Strawberry",
  "Papaya",
  "Pineapple",
  "Avocado",
  "Lemon",
  "Grapes",
  "Pomegranate",
  "Pear",
  "Peach",
  "Plum",
  "Cherry",
  "Broccoli",
  "Cauliflower",
  "Green Bean",
  "Zucchini",
  "Sweet Corn",
  "Cassava",
  "Arrowroot",
];

const cropTypes = ["Cereal", "Vegetable", "Fruit", "Oilseed", "Pulse", "Spice", "Root", "Leafy"];
const qualityGrades = ["A", "B", "C"];
const buyerNames = [
  "Metro Fresh",
  "Harvest Hub",
  "Agri Traders",
  "Green Fields Market",
  "Export Agro",
  "City Wholesale",
  "Retail Mart",
  "FarmDirect",
  "Organic Outlet",
  "FreshMart",
  "Global Grains",
  "BulkBuy",
  "Village Market",
  "Urban Produce",
  "Sunrise Distributors",
  "Golden Harvest",
  "Agro Exporters",
  "Market Plaza",
  "Crop Connect",
  "WholeSale Depot",
];
const buyerTypes = ["Retail", "Wholesale", "Export", "Distributor", "Grocery", "Food Processing"];
const locations = [
  "North Warehouse",
  "South Warehouse",
  "East Cold Storage",
  "West Depot",
  "Central Hub",
  "Hilltop Store",
  "Riverfront Shed",
  "Valley Warehouse",
  "Coastal Depot",
  "Market Yard",
  "Logistics Park",
  "Transit Point",
  "Greenhouse Depot",
  "Field Storage",
  "Urban Warehouse",
];
const vehicleTypes = ["Truck", "Van", "Mini Truck", "Refrigerated Van", "Flatbed", "Trailer", "Container", "Pickup", "Lorry"];
const paymentStatuses = ["paid", "pending", "delayed", "cancelled"];
const farmerNames = [
  "John Doe",
  "Jane Smith",
  "Ravi Kumar",
  "Anita Patel",
  "Sunil Rao",
  "Priya Shah",
  "Amit Singh",
  "Neha Verma",
  "Deepak Joshi",
  "Kavita Nair",
  "Rahul Das",
  "Meera Iyer",
  "Rohit Gandhi",
  "Sonia Menon",
  "Arun Chakraborty",
  "Shruti Bose",
  "Manoj Sinha",
  "Pooja Gupta",
  "Vijay Reddy",
  "Swati Kulkarni",
];

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function paddedNumber(num, length = 2) {
  return String(num).padStart(length, "0");
}

function randomDateWithinMonths(months = 18) {
  const now = new Date();
  const past = new Date(now);
  past.setMonth(now.getMonth() - months);
  const timestamp = randomBetween(past.getTime(), now.getTime());
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${paddedNumber(date.getMonth() + 1)}-${paddedNumber(date.getDate())} ${paddedNumber(date.getHours())}:${paddedNumber(date.getMinutes())}:${paddedNumber(date.getSeconds())}`;
}

async function insertRows(targetCount, tableName, existingCount, columns, generateRow) {
  const missing = Math.max(0, targetCount - existingCount);
  if (!missing) return 0;

  const batchSize = 50;
  let inserted = 0;

  for (let i = 0; i < missing; i += batchSize) {
    const batch = [];
    for (let j = i; j < Math.min(i + batchSize, missing); j += 1) {
      batch.push(generateRow(j));
    }

    const values = batch
      .map((row) => `(${row.map((value) => value).join(",")})`)
      .join(",\n");

    const sql = `INSERT INTO ${tableName} (${columns}) VALUES\n${values}`;
    await pool.query(sql);
    inserted += batch.length;
  }

  return inserted;
}

async function createSampleData() {
  try {
    const [farmerRows] = await pool.query("SELECT COUNT(*) AS count FROM farmer");
    const farmerCount = farmerRows[0].count;
    const farmersToCreate = 120;

    if (farmerCount < farmersToCreate) {
      console.log(`Adding ${farmersToCreate - farmerCount} farmers...`);
      await insertRows(
        farmersToCreate,
        "farmer",
        farmerCount,
        "name, farm_location, contact_number, address",
        (index) => {
          const name = `${randomElement(farmerNames)} ${index + farmerCount + 1}`;
          const location = `Block ${String.fromCharCode(65 + (index % 6))}`;
          const contact = `7000${randomBetween(100000, 999999)}`;
          const address = `Plot ${randomBetween(1, 250)}, ${location}`;
          return [
            `'${name.replace(/'/g, "\\'")}'`,
            `'${location.replace(/'/g, "\\'")}'`,
            `'${contact}'`,
            `'${address.replace(/'/g, "\\'")}'`,
          ];
        }
      );
    }

    const [buyerRows] = await pool.query("SELECT COUNT(*) AS count FROM buyer");
    const buyerCount = buyerRows[0].count;
    const buyersToCreate = 60;

    if (buyerCount < buyersToCreate) {
      console.log(`Adding ${buyersToCreate - buyerCount} buyers...`);
      await insertRows(
        buyersToCreate,
        "buyer",
        buyerCount,
        "buyer_name, contact_number, buyer_type",
        (index) => {
          const name = `${randomElement(buyerNames)} ${index + buyerCount + 1}`;
          const contact = `8000${randomBetween(100000, 999999)}`;
          const type = randomElement(buyerTypes);
          return [`'${name.replace(/'/g, "\\'")}'`, `'${contact}'`, `'${type}'`];
        }
      );
    }

    const [logisticsRows] = await pool.query("SELECT COUNT(*) AS count FROM logistics");
    const logisticsCount = logisticsRows[0].count;
    const logisticsToCreate = 25;

    if (logisticsCount < logisticsToCreate) {
      console.log(`Adding ${logisticsToCreate - logisticsCount} logistics providers...`);
      await insertRows(
        logisticsToCreate,
        "logistics",
        logisticsCount,
        "vehicle_type, transport_cost, delivery_time",
        (index) => {
          const vehicle = randomElement(vehicleTypes);
          const transportCost = randomBetween(50, 250).toFixed(2);
          const deliveryTime = `${randomBetween(1, 5)} day${randomBetween(1, 5) > 1 ? "s" : ""}`;
          return [`'${vehicle}'`, `${transportCost}`, `'${deliveryTime}'`];
        }
      );
    }

    const [warehouseRows] = await pool.query("SELECT COUNT(*) AS count FROM warehouse");
    const warehouseCount = warehouseRows[0].count;
    const warehousesToCreate = 25;

    if (warehouseCount < warehousesToCreate) {
      console.log(`Adding ${warehousesToCreate - warehouseCount} warehouses...`);
      await insertRows(
        warehousesToCreate,
        "warehouse",
        warehouseCount,
        "location, storage_capacity, available_space",
        (index) => {
          const location = `${randomElement(locations)} ${index + warehouseCount + 1}`;
          const capacity = randomBetween(5000, 22000).toFixed(2);
          const available = randomBetween(1000, Number(capacity)).toFixed(2);
          return [`'${location.replace(/'/g, "\\'")}'`, `${capacity}`, `${available}`];
        }
      );
    }

    const [cropCountRows] = await pool.query("SELECT COUNT(*) AS count FROM crop");
    const cropCount = cropCountRows[0].count;
    const cropsToCreate = 220;

    if (cropCount < cropsToCreate) {
      const [farmerIdsRows] = await pool.query("SELECT farmer_id FROM farmer");
      const farmerIds = farmerIdsRows.map((row) => row.farmer_id);
      console.log(`Adding ${cropsToCreate - cropCount} crop rows...`);
      await insertRows(
        cropsToCreate,
        "crop",
        cropCount,
        "crop_name, crop_type, quantity, quality_grade, farmer_id",
        (index) => {
          const name = randomElement(cropNames);
          const type = randomElement(cropTypes);
          const quantity = randomBetween(250, 3000).toFixed(2);
          const grade = randomElement(qualityGrades);
          const farmerId = farmerIds[randomBetween(0, farmerIds.length - 1)];
          return [`'${name}'`, `'${type}'`, `${quantity}`, `'${grade}'`, `${farmerId}`];
        }
      );
    }

    const [transactionCountRows] = await pool.query("SELECT COUNT(*) AS count FROM transactiondetails");
    const transactionCount = transactionCountRows[0].count;
    const transactionsToCreate = 1200;

    if (transactionCount < transactionsToCreate) {
      const [cropIdsRows] = await pool.query("SELECT crop_id FROM crop");
      const cropIds = cropIdsRows.map((row) => row.crop_id);
      const [buyerIdsRows] = await pool.query("SELECT buyer_id FROM buyer");
      const buyerIds = buyerIdsRows.map((row) => row.buyer_id);
      const [logisticsIdsRows] = await pool.query("SELECT logistics_id FROM logistics");
      const logisticsIds = logisticsIdsRows.map((row) => row.logistics_id);

      console.log(`Adding ${transactionsToCreate - transactionCount} transaction rows...`);
      await insertRows(
        transactionsToCreate,
        "transactiondetails",
        transactionCount,
        "price, transaction_date, payment_status, crop_id, buyer_id, logistics_id",
        (index) => {
          const cropId = cropIds[randomBetween(0, cropIds.length - 1)];
          const buyerId = buyerIds[randomBetween(0, buyerIds.length - 1)];
          const logisticsId = logisticsIds[randomBetween(0, logisticsIds.length - 1)];
          const price = randomBetween(120, 2500).toFixed(2);
          const transactionDate = randomDateWithinMonths(14);
          const status = randomElement(paymentStatuses);
          return [`${price}`, `'${transactionDate}'`, `'${status}'`, `${cropId}`, `${buyerId}`, `${logisticsId}`];
        }
      );
    }

    console.log("Dataset seeding complete.");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

createSampleData();
