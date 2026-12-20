function offsetDateIso(daysFromToday) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

function buildSeedOrders() {
  return [
    { productName: 'CNC Precision Servo Housing', quantity: 1200, status: 'Pending', dueDate: offsetDateIso(-2) },
    { productName: 'EV Battery Thermal Cooling Plate', quantity: 850, status: 'In Progress', dueDate: offsetDateIso(0) },
    { productName: 'Industrial LiDAR Optical Mount', quantity: 640, status: 'Pending', dueDate: offsetDateIso(1) },
    { productName: 'Semiconductor Wafer Handling Arm', quantity: 320, status: 'Pending', dueDate: offsetDateIso(2) },
    { productName: 'High-Torque Stepper Gear Assembly', quantity: 1500, status: 'In Progress', dueDate: offsetDateIso(3) },
    { productName: 'Automated Conveyor Sensor Bracket', quantity: 900, status: 'Pending', dueDate: offsetDateIso(4) },
    { productName: 'Aerospace Titanium Fastener Kit', quantity: 450, status: 'In Progress', dueDate: offsetDateIso(5) },
    { productName: 'PLC Control Cabinet Backplane', quantity: 180, status: 'Pending', dueDate: offsetDateIso(6) },
    { productName: 'Robotic End-Effector Gripper Jaw', quantity: 260, status: 'In Progress', dueDate: offsetDateIso(7) },
    { productName: 'Smart Factory Edge Gateway Enclosure', quantity: 720, status: 'Pending', dueDate: offsetDateIso(8) },
    { productName: 'Hydraulic Manifold Valve Block', quantity: 140, status: 'In Progress', dueDate: offsetDateIso(9) },
    { productName: '5G Industrial Antenna Radome', quantity: 520, status: 'Pending', dueDate: offsetDateIso(11) },
    { productName: 'Solar Inverter IGBT Heatsink', quantity: 1100, status: 'In Progress', dueDate: offsetDateIso(12) },
    { productName: 'Medical Infusion Pump Chassis', quantity: 300, status: 'Pending', dueDate: offsetDateIso(14) },
    { productName: 'Autonomous AGV Wheel Hub', quantity: 220, status: 'In Progress', dueDate: offsetDateIso(15) },
    { productName: 'Precision Laser Cutting Nozzle Set', quantity: 800, status: 'Pending', dueDate: offsetDateIso(18) },
    { productName: 'Cleanroom HEPA Filter Frame', quantity: 95, status: 'Pending', dueDate: offsetDateIso(20) },
    { productName: 'Brushless DC Motor Stator Core', quantity: 600, status: 'In Progress', dueDate: offsetDateIso(22) },
    { productName: 'Pneumatic Actuator Cylinder Tube', quantity: 350, status: 'Pending', dueDate: offsetDateIso(26) },
    { productName: 'Carbon Fiber Drone Gimbal Frame', quantity: 120, status: 'Pending', dueDate: offsetDateIso(30) },
    { productName: 'Smart Meter Polycarbonate Casing', quantity: 2000, status: 'Completed', dueDate: offsetDateIso(-3) },
    { productName: 'Industrial Ethernet Switch Chassis', quantity: 400, status: 'Completed', dueDate: offsetDateIso(-1) },
    { productName: 'CNC Spindle Bearing Retainer', quantity: 275, status: 'Completed', dueDate: offsetDateIso(2) },
    { productName: 'Robotic Welding Torch Collar', quantity: 160, status: 'Completed', dueDate: offsetDateIso(5) },
    { productName: 'PCB SMT Reflow Carrier Tray', quantity: 550, status: 'Completed', dueDate: offsetDateIso(7) },
  ];
}

function seedDatabaseIfEmpty(db) {
  const countRow = db.get('SELECT COUNT(*) AS count FROM production_orders');
  if (countRow && Number(countRow.count) > 0) {
    return 0;
  }

  const orders = buildSeedOrders();
  const baseTime = Date.now() - orders.length * 3600 * 1000;

  orders.forEach((order, index) => {
    const orderCode = `ORD-${1001 + index}`;
    const timestamp = new Date(baseTime + index * 3600 * 1000).toISOString();
    db.run(
      `INSERT INTO production_orders (order_code, product_name, quantity, status, due_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [orderCode, order.productName, order.quantity, order.status, order.dueDate, timestamp, timestamp],
      { skipPersist: true }
    );
  });

  db.persist();
  return orders.length;
}

module.exports = {
  seedDatabaseIfEmpty,
  buildSeedOrders,
};
