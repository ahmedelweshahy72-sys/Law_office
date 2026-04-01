// ========================
// models/User.js
// ========================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['admin', 'lawyer', 'employee'], default: 'employee' },
  phone: String,
  isActive: { type: Boolean, default: true },
  permissions: {
    clients: { view: Boolean, add: Boolean, edit: Boolean, delete: Boolean },
    cases: { view: Boolean, add: Boolean, edit: Boolean, delete: Boolean },
    sessions: { view: Boolean, add: Boolean, edit: Boolean, delete: Boolean },
    employees: { view: Boolean, add: Boolean, edit: Boolean, delete: Boolean },
    expenses: { view: Boolean, add: Boolean, edit: Boolean, delete: Boolean },
    fees: { view: Boolean, add: Boolean, edit: Boolean, delete: Boolean },
    reports: { view: Boolean },
  }
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);

// ========================
// models/Client.js  
// ========================
const ClientSchema = new mongoose.Schema({
  code: { type: String, unique: true }, // Auto-generated
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  phone2: String,
  address: String,
  nationalId: String,
  idCardImage: String, // file path
  powerOfAttorney: String, // file path
  notes: String,
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true, toJSON: { virtuals: true } });

ClientSchema.virtual('cases', {
  ref: 'Case', localField: '_id', foreignField: 'client'
});

ClientSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.model('Client').countDocuments();
    this.code = 'CLT-' + String(count + 1).padStart(4, '0');
  }
  next();
});

module.exports = mongoose.model('Client', ClientSchema);

// ========================
// models/Case.js
// ========================
const CaseSchema = new mongoose.Schema({
  caseNumber: { type: String, required: true },
  year: { type: Number, required: true },
  role: { type: String, enum: ['مدعي', 'مدعى عليه', 'محكوم عليه', 'مستأنف', 'مستأنف ضده'], required: true },
  court: { type: String, required: true },
  caseType: { type: String, enum: ['جنائية', 'مدنية', 'تجارية', 'أسرة', 'عمالية', 'إدارية', 'أخرى'], required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  powerOfAttorneyNum: String,
  opponent: { name: String, role: String, address: String, lawyerName: String, lawyerPhone: String },
  status: { type: String, enum: ['نشطة', 'قيد النظر', 'محجوزة', 'مغلقة', 'مكسوبة', 'مخسورة'], default: 'نشطة' },
  totalFees: { type: Number, default: 0 },
  paidFees: { type: Number, default: 0 },
  notes: String,
  documents: [{ name: String, path: String, uploadedAt: Date }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true, toJSON: { virtuals: true } });

CaseSchema.virtual('remainingFees').get(function() {
  return this.totalFees - this.paidFees;
});

module.exports = mongoose.model('Case', CaseSchema);

// ========================
// models/Session.js
// ========================
const SessionSchema = new mongoose.Schema({
  case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', required: true },
  date: { type: Date, required: true },
  decision: { type: String, enum: ['تأجيل', 'حجز للحكم', 'استمرار التحقيق', 'صدور حكم', 'انتهاء', 'أخرى'] },
  nextSessionDate: Date,
  notes: String,
  documents: [{ name: String, path: String, uploadedAt: Date }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Session', SessionSchema);

// ========================
// models/Employee.js
// ========================
const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  job: { type: String, enum: ['محامي', 'سكرتير', 'محاسب', 'مساعد قانوني', 'أخرى'], required: true },
  salary: Number,
  isActive: { type: Boolean, default: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Employee', EmployeeSchema);

// ========================
// models/Attendance.js
// ========================
const AttendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, required: true },
  checkIn: Date,
  checkOut: Date,
  status: { type: String, enum: ['حاضر', 'غائب', 'إجازة', 'تأخر'], default: 'حاضر' },
  notes: String
}, { timestamps: true });

AttendanceSchema.virtual('duration').get(function() {
  if (this.checkIn && this.checkOut) {
    return Math.round((this.checkOut - this.checkIn) / 3600000 * 10) / 10;
  }
  return null;
});

module.exports = mongoose.model('Attendance', AttendanceSchema);

// ========================
// models/Task.js
// ========================
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  status: { type: String, enum: ['pending', 'inprogress', 'completed'], default: 'pending' },
  dueDate: Date,
  completedAt: Date,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);

// ========================
// models/Expense.js
// ========================
const ExpenseSchema = new mongoose.Schema({
  type: { type: String, enum: ['رسوم قضائية', 'مواصلات', 'قرطاسية', 'خبير', 'أتعاب مساعد', 'أخرى'], required: true },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true, default: Date.now },
  case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  description: String,
  receipt: String, // file path
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', ExpenseSchema);

// ========================
// models/Payment.js
// ========================
const PaymentSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case' },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true, default: Date.now },
  method: { type: String, enum: ['نقدي', 'تحويل بنكي', 'شيك', 'محفظة إلكترونية'], default: 'نقدي' },
  notes: String,
  receiptNumber: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// After saving payment, update Case paidFees
PaymentSchema.post('save', async function() {
  if (this.case) {
    const Case = mongoose.model('Case');
    const payments = await mongoose.model('Payment').aggregate([
      { $match: { case: this.case } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const total = payments[0]?.total || 0;
    await Case.findByIdAndUpdate(this.case, { paidFees: total });
  }
});

module.exports = mongoose.model('Payment', PaymentSchema);
