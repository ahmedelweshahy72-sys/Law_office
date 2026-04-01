const mongoose = require('mongoose');
require('dotenv').config();

// Load all models
require('../models/index');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/law-office');
    console.log('🔗 Connected to database');

    // Clear existing data
    const models = ['User', 'Client', 'Case', 'Session', 'Employee', 'Task', 'Expense', 'Payment', 'Attendance'];
    for (const m of models) await mongoose.model(m).deleteMany({});
    console.log('🗑️  Cleared existing data');

    const User = mongoose.model('User');
    const Client = mongoose.model('Client');
    const Case = mongoose.model('Case');
    const Session = mongoose.model('Session');
    const Employee = mongoose.model('Employee');
    const Task = mongoose.model('Task');
    const Expense = mongoose.model('Expense');
    const Payment = mongoose.model('Payment');

    // Create admin user
    const admin = await User.create({
      name: 'المستشار حسين الوشاحي',
      email: 'admin@alwishahi.law',
      password: 'admin123456',
      role: 'admin',
      phone: '01234567890'
    });
    console.log('👤 Admin created: admin@alwishahi.law / admin123456');

    // Create lawyer user
    await User.create({
      name: 'أحمد محمد',
      email: 'lawyer@alwishahi.law',
      password: 'lawyer123456',
      role: 'lawyer',
      phone: '01012345678'
    });

    // Create clients
    const clients = await Client.insertMany([
      { name: 'عمر المنصور', phone: '0501234567', address: 'الزقازيق، الشرقية', nationalId: '29001011234567', createdBy: admin._id },
      { name: 'سامي الغامدي', phone: '0551234567', address: 'القاهرة، مدينة نصر', createdBy: admin._id },
      { name: 'هناء الشمري', phone: '0521234567', address: 'الإسماعيلية', createdBy: admin._id },
      { name: 'خالد التميمي', phone: '0561234567', address: 'بلبيس، الشرقية', createdBy: admin._id },
      { name: 'نوف السبيعي', phone: '0531234567', address: 'الزقازيق', createdBy: admin._id },
      { name: 'محمد الحربي', phone: '0541234567', address: 'أبو كبير، الشرقية', createdBy: admin._id },
    ]);
    console.log(`👥 Created ${clients.length} clients`);

    // Create cases
    const cases = await Case.insertMany([
      { caseNumber: '234', year: 2024, role: 'مدعي', court: 'جنح الزقازيق', caseType: 'جنائية', client: clients[0]._id, status: 'نشطة', totalFees: 40000, paidFees: 25000, opponent: { name: 'أحمد علي', role: 'مدعى عليه' }, createdBy: admin._id },
      { caseNumber: '891', year: 2024, role: 'مدعى عليه', court: 'ابتدائي الشرقية', caseType: 'مدنية', client: clients[1]._id, status: 'قيد النظر', totalFees: 20000, paidFees: 18000, opponent: { name: 'شركة النيل', role: 'مدعي' }, createdBy: admin._id },
      { caseNumber: '77', year: 2024, role: 'مستأنف', court: 'تجاري الزقازيق', caseType: 'تجارية', client: clients[3]._id, status: 'محجوزة', totalFees: 15000, paidFees: 0, opponent: { name: 'بنك القاهرة', role: 'مستأنف ضده' }, createdBy: admin._id },
      { caseNumber: '102', year: 2025, role: 'مدعي', court: 'محكمة الأسرة', caseType: 'أسرة', client: clients[2]._id, status: 'نشطة', totalFees: 30000, paidFees: 5000, createdBy: admin._id },
      { caseNumber: '201', year: 2024, role: 'محكوم عليه', court: 'جنح الزقازيق', caseType: 'جنائية', client: clients[4]._id, status: 'مغلقة', totalFees: 25000, paidFees: 25000, createdBy: admin._id },
    ]);
    console.log(`📁 Created ${cases.length} cases`);

    // Create sessions
    const now = new Date();
    await Session.insertMany([
      { case: cases[0]._id, date: new Date(now.getTime() + 3 * 86400000), decision: 'تأجيل', nextSessionDate: new Date(now.getTime() + 17 * 86400000), notes: 'تأجيل لحضور الشهود', createdBy: admin._id },
      { case: cases[1]._id, date: new Date(now.getTime() + 5 * 86400000), decision: 'استمرار التحقيق', notes: 'طلب المحكمة مستندات إضافية', createdBy: admin._id },
      { case: cases[2]._id, date: new Date(now.getTime() - 5 * 86400000), decision: 'حجز للحكم', notes: 'حُجز للحكم في 30 يوم', createdBy: admin._id },
      { case: cases[0]._id, date: new Date(now.getTime() - 15 * 86400000), decision: 'تأجيل', nextSessionDate: new Date(now.getTime() + 3 * 86400000), notes: 'تأجيل لطلب المستندات', createdBy: admin._id },
    ]);
    console.log('📅 Created sessions');

    // Create employees
    const employees = await Employee.insertMany([
      { name: 'أحمد محمد', phone: '01012345678', email: 'ahmed@alwishahi.law', job: 'محامي', salary: 8000 },
      { name: 'سارة يوسف', phone: '01112345678', email: 'sara@alwishahi.law', job: 'سكرتير', salary: 4000 },
      { name: 'محمود علي', phone: '01212345678', job: 'مساعد قانوني', salary: 5000 },
    ]);
    console.log(`👤 Created ${employees.length} employees`);

    // Create tasks
    await Task.insertMany([
      { title: 'مراجعة عقد شركة النور', description: 'مراجعة بنود العقد وتحديد الثغرات', assignedTo: employees[0]._id, priority: 'high', status: 'pending', dueDate: new Date(now.getTime() + 2 * 86400000), createdBy: admin._id },
      { title: 'إعداد مذكرة دفاع قضية 234', assignedTo: employees[0]._id, priority: 'high', status: 'inprogress', dueDate: new Date(now.getTime() + 4 * 86400000), createdBy: admin._id },
      { title: 'تجديد توكيل خالد التميمي', assignedTo: employees[1]._id, priority: 'medium', status: 'pending', dueDate: new Date(now.getTime() + 7 * 86400000), createdBy: admin._id },
      { title: 'تسجيل القضية 102 في المحكمة', assignedTo: employees[0]._id, priority: 'medium', status: 'inprogress', createdBy: admin._id },
      { title: 'أرشفة ملفات 2023', assignedTo: employees[2]._id, priority: 'low', status: 'completed', completedAt: new Date(), createdBy: admin._id },
    ]);
    console.log('✅ Created tasks');

    // Create expenses
    await Expense.insertMany([
      { type: 'رسوم قضائية', amount: 1200, date: new Date(now.getTime() - 2 * 86400000), case: cases[0]._id, description: 'رسوم تسجيل الدعوى', createdBy: admin._id },
      { type: 'مواصلات', amount: 350, date: new Date(now.getTime() - 4 * 86400000), case: cases[1]._id, description: 'تنقل للمحكمة', createdBy: admin._id },
      { type: 'قرطاسية', amount: 180, date: new Date(now.getTime() - 6 * 86400000), description: 'مستلزمات مكتبية', createdBy: admin._id },
      { type: 'خبير', amount: 2500, date: new Date(now.getTime() - 8 * 86400000), case: cases[2]._id, description: 'أتعاب خبير مالي', createdBy: admin._id },
      { type: 'رسوم قضائية', amount: 800, date: new Date(now.getTime() - 10 * 86400000), case: cases[3]._id, description: 'رسوم استئناف', createdBy: admin._id },
    ]);
    console.log('💸 Created expenses');

    // Create payments
    await Payment.insertMany([
      { client: clients[0]._id, case: cases[0]._id, amount: 15000, date: new Date(now.getTime() - 30 * 86400000), method: 'نقدي', notes: 'دفعة أولى', createdBy: admin._id },
      { client: clients[0]._id, case: cases[0]._id, amount: 10000, date: new Date(now.getTime() - 5 * 86400000), method: 'تحويل بنكي', notes: 'دفعة ثانية', createdBy: admin._id },
      { client: clients[1]._id, case: cases[1]._id, amount: 18000, date: new Date(now.getTime() - 20 * 86400000), method: 'شيك', createdBy: admin._id },
      { client: clients[2]._id, case: cases[3]._id, amount: 5000, date: new Date(now.getTime() - 15 * 86400000), method: 'نقدي', notes: 'دفعة أولى', createdBy: admin._id },
      { client: clients[4]._id, case: cases[4]._id, amount: 25000, date: new Date(now.getTime() - 60 * 86400000), method: 'نقدي', notes: 'دفعة كاملة', createdBy: admin._id },
    ]);
    console.log('💰 Created payments');

    console.log('\n✨ تم إنشاء البيانات التجريبية بنجاح!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 بيانات الدخول:');
    console.log('   المدير: admin@alwishahi.law / admin123456');
    console.log('   المحامي: lawyer@alwishahi.law / lawyer123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ خطأ:', err);
    process.exit(1);
  }
};

seedData();
