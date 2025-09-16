const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads', 'profile-images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for profile image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename: accountNumber_timestamp.extension
    const accountNumber = req.params.accountNumber || 'user';
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    cb(null, `${accountNumber}_${timestamp}${extension}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Serve uploaded images
app.use('/uploads/profile-images', express.static(uploadsDir));

// Serve the database viewer
app.get('/database-viewer', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'database-viewer.html'));
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).send({
    status: 'OK',
    message: 'Infinity Bank server is running',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// MongoDB Connection
// Try to connect to MongoDB, but continue without it if connection fails
mongoose.connect('mongodb://localhost:27017/infinity_bank', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ Connected to MongoDB successfully!');
}).catch((error) => {
  console.log('⚠️  MongoDB connection failed, running in mock mode:', error.message);
  console.log('💡 To use real database, install MongoDB from: https://www.mongodb.com/try/download/community');
});

const db = mongoose.connection;
db.on('error', (error) => {
  console.log('MongoDB error:', error.message);
});
db.once('open', () => {
  console.log('📊 MongoDB database is ready!');
});

// Mongoose Schema and Model
const applicationSchema = new mongoose.Schema({
  // Account Information
  accountType: { type: String, required: true },
  accountNumber: { type: String, required: true, unique: true },
  ifscCode: { type: String, default: 'INFI0001234' },
  branchCode: { type: String, default: '001234' },
  
  // Personal Information
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  fullName: { type: String },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, required: true },
  
  // Contact Information
  mobile: { type: String, required: true },
  email: { type: String, required: true },
  address: {
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String },
    fullAddress: { type: String }
  },
  
  // Documents
  addressProof: { type: String, required: true },
  documentsUploaded: {
    addressProof: { type: Boolean, default: false },
    photograph: { type: Boolean, default: false },
    signature: { type: Boolean, default: false }
  },
  
  // Application Details
  applicationId: { type: String, required: true, unique: true },
  applicationDate: { type: Date, default: Date.now },
  status: { type: String, default: 'Approved' }, // For demo purposes
  approvalDate: { type: Date, default: Date.now },
  
  // Account Details
  balance: { type: Number, default: 1000 }, // Starting balance
  accountOpenDate: { type: Date, default: Date.now },
  nomineeDetails: {
    name: { type: String },
    relationship: { type: String }
  },
  
  // Profile Image
  profileImage: { type: String } // URL to uploaded profile image
}, {
  timestamps: true
});

// Loan Application Schema
const loanApplicationSchema = new mongoose.Schema({
  // Loan Information
  loanType: { type: String, required: true }, // car, home, personal, health, business, education
  loanAmount: { type: Number, required: true },
  loanTenure: { type: Number, required: true }, // in years
  interestRate: { type: Number, default: function() {
    const rates = {
      car: 7.5, home: 6.8, personal: 10.5, 
      health: 9.5, business: 8.5, education: 8.0
    };
    return rates[this.loanType] || 10;
  }},
  estimatedEMI: { type: Number },
  
  // Personal Information
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, required: true },
  maritalStatus: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  emailAddress: { type: String, required: true },
  presentAddress: { type: String, required: true },
  pinCode: { type: String, required: true },
  yearsAtAddress: { type: String, required: true },
  
  // Employment Information
  employmentType: { type: String, required: true },
  companyName: { type: String, required: true },
  designation: { type: String, required: true },
  experience: { type: String, required: true },
  grossIncome: { type: Number, required: true },
  netIncome: { type: Number, required: true },
  otherIncome: { type: Number, default: 0 },
  emiObligations: { type: Number, default: 0 },
  
  // Loan Specific Fields (conditional based on loan type)
  loanSpecificData: {
    // Car Loan
    vehicleType: String,
    vehicleBrand: String,
    vehicleModel: String,
    vehiclePrice: Number,
    
    // Home Loan
    propertyType: String,
    propertyValue: Number,
    propertyAddress: String,
    
    // Business Loan
    businessType: String,
    businessVintage: String,
    annualTurnover: Number,
    loanPurpose: String,
    
    // Education Loan
    courseType: String,
    institutionName: String,
    courseDuration: String,
    courseFee: Number
  },
  
  // Documents
  documents: {
    identityProof: String,
    addressProof: String,
    incomeProof: String,
    identityProofFile: String,
    addressProofFile: String,
    incomeProofFile: String
  },
  
  // Application Details
  applicationId: { type: String, required: true, unique: true },
  accountNumber: { type: String }, // Link to user's account
  applicationDate: { type: Date, default: Date.now },
  status: { type: String, default: 'Under Review', enum: ['Under Review', 'Approved', 'Rejected', 'Disbursed'] },
  approvalDate: { type: Date },
  disbursementDate: { type: Date },
  
  // Additional fields
  loanPurposeText: { type: String },
  termsAccepted: { type: Boolean, default: true }
}, {
  timestamps: true
});

const LoanApplication = mongoose.model('LoanApplication', loanApplicationSchema);

// Card Application Schema
const cardApplicationSchema = new mongoose.Schema({
  // Card Information
  cardType: { type: String, required: true }, // debit, credit
  cardVariant: { type: String, required: true }, // classic, platinum, etc.
  
  // Personal Information
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  emailAddress: { type: String, required: true },
  address: { type: String, required: true },
  pinCode: { type: String, required: true },
  
  // Employment Information (for credit cards)
  employmentType: { type: String },
  companyName: { type: String },
  monthlyIncome: { type: Number },
  
  // Existing Account Information
  accountNumber: { type: String, required: true },
  
  // Card Details (after approval)
  cardNumber: { type: String },
  expiryDate: { type: Date },
  cvv: { type: String },
  cardLimit: { type: Number }, // For credit cards
  
  // Application Details
  applicationId: { type: String, required: true, unique: true },
  applicationDate: { type: Date, default: Date.now },
  status: { type: String, default: 'Under Review', enum: ['Under Review', 'Approved', 'Rejected', 'Active', 'Blocked'] },
  approvalDate: { type: Date },
  
  // Documents
  documents: {
    identityProof: String,
    addressProof: String,
    incomeProof: String
  }
}, {
  timestamps: true
});

const CardApplication = mongoose.model('CardApplication', cardApplicationSchema);

// Internet Banking Registration Schema
const internetBankingSchema = new mongoose.Schema({
  accountNumber: { type: String, required: true },
  fullName: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  emailAddress: { type: String, required: true },
  dateOfBirth: { type: Date, required: true, default: () => new Date('1990-01-01') },
  
  // Login Credentials
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Should be hashed in production
  
  // Security
  securityQuestion: { type: String, required: true, default: 'What is your first school name?' },
  securityAnswer: { type: String, required: true, default: 'Infinity Public School' },
  transactionPassword: { type: String }, // 4-digit transaction password for money transfers
  
  // Status
  status: { type: String, default: 'Active', enum: ['Active', 'Suspended', 'Blocked'] },
  registrationDate: { type: Date, default: Date.now },
  lastLogin: { type: Date },
  
  // Alert Preferences
  smsAlerts: { type: Boolean, default: true },
  emailAlerts: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Transaction Schema
const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, required: true, unique: true },
  fromAccount: { type: String, required: true },
  toAccount: { type: String, required: true },
  amount: { type: Number, required: true },
  purpose: { type: String, required: true },
  type: { type: String, enum: ['debit', 'credit'], required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  category: { type: String, default: 'transfer' },
  description: { type: String, required: true },
  newBalance: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const Transaction = mongoose.model('Transaction', transactionSchema);

const InternetBanking = mongoose.model('InternetBanking', internetBankingSchema);
  
const Application = mongoose.model('Application', applicationSchema);

// API Endpoint to handle form submission
app.post('/api/apply', async (req, res) => {
  try {
    console.log('\n📝 =========================');
    console.log('📝 FORM SUBMISSION RECEIVED');
    console.log('📝 =========================');
    console.log('📝 Raw form data received:', JSON.stringify(req.body, null, 2));
    
    // Extract and validate required fields
    const {
      accountType,
      firstName,
      lastName, 
      dateOfBirth,
      gender,
      mobile,
      email,
      city,
      state,
      addressProof
    } = req.body;
    
    // Log extracted fields
    console.log('📝 Extracted fields:');
    console.log('  - Account Type:', accountType);
    console.log('  - Name:', firstName, lastName);
    console.log('  - DOB:', dateOfBirth);
    console.log('  - Gender:', gender);
    console.log('  - Mobile:', mobile);
    console.log('  - Email:', email);
    console.log('  - Location:', city, state);
    console.log('  - Address Proof:', addressProof);
    
    // Generate unique account number and application ID
    const accountNumber = generateAccountNumber();
    const applicationId = generateApplicationId();
    
    console.log('📝 Generated IDs:');
    console.log('  - Account Number:', accountNumber);
    console.log('  - Application ID:', applicationId);
    
    // Process the form data with proper structure
    const applicationData = {
      // Account Information
      accountType: accountType,
      accountNumber: accountNumber,
      applicationId: applicationId,
      ifscCode: 'INFI0001234',
      branchCode: '001234',
      
      // Personal Information
      firstName: firstName,
      lastName: lastName,
      fullName: `${firstName} ${lastName}`,
      dateOfBirth: new Date(dateOfBirth),
      gender: gender,
      
      // Contact Information
      mobile: mobile,
      email: email,
      address: {
        city: city,
        state: state,
        pincode: req.body.pincode || '',
        fullAddress: `${city}, ${state}`
      },
      
      // Also store at root level for backward compatibility
      city: city,
      state: state,
      
      // Documents
      addressProof: addressProof,
      documentsUploaded: {
        addressProof: true,
        photograph: true,
        signature: true
      },
      
      // Application Details
      applicationDate: new Date(),
      status: 'Approved',
      approvalDate: new Date(),
      
      // Account Details
      balance: 1000,
      accountOpenDate: new Date()
    };
    
    console.log('💾 Processed application data for database:');
    console.log(JSON.stringify(applicationData, null, 2));
    
    const application = new Application(applicationData);
    const savedApplication = await application.save();
    
    console.log('✅ Successfully saved to database!');
    console.log('✅ Account Number:', savedApplication.accountNumber);
    console.log('✅ Full Name:', savedApplication.fullName);
    console.log('✅ City/State:', savedApplication.city, '/', savedApplication.state);
    console.log('📝 =========================\n');
    
    res.status(201).send({ 
      message: 'Application submitted successfully!',
      accountDetails: {
        accountNumber: savedApplication.accountNumber,
        ifscCode: savedApplication.ifscCode,
        applicationId: savedApplication.applicationId,
        fullName: savedApplication.fullName,
        accountType: savedApplication.accountType,
        balance: savedApplication.balance,
        accountOpenDate: savedApplication.accountOpenDate,
        branchCode: savedApplication.branchCode
      }
    });
  } catch (error) {
    console.error('❌ Error saving application:');
    console.error('❌ Error message:', error.message);
    console.error('❌ Full error:', error);
    res.status(400).send({ message: 'Failed to submit application', error: error.message });
  }
});

// API Endpoint to view all applications
app.get('/api/applications', async (req, res) => {
  try {
    console.log('\n📊 ===========================');
    console.log('📊 RETRIEVING ALL APPLICATIONS');
    console.log('📊 ===========================');
    
    const applications = await Application.find().sort({ createdAt: -1 });
    console.log(`📊 Found ${applications.length} applications in database`);
    
    // Log a sample of the data structure for debugging
    if (applications.length > 0) {
      console.log('📊 Sample application data structure:');
      console.log('  - ID:', applications[0]._id);
      console.log('  - Account Number:', applications[0].accountNumber);
      console.log('  - Full Name:', applications[0].fullName);
      console.log('  - First/Last Name:', applications[0].firstName, applications[0].lastName);
      console.log('  - City (root):', applications[0].city);
      console.log('  - State (root):', applications[0].state);
      console.log('  - Address object:', applications[0].address);
      console.log('  - Mobile:', applications[0].mobile);
      console.log('  - Email:', applications[0].email);
      console.log('  - Account Type:', applications[0].accountType);
      console.log('  - Created At:', applications[0].createdAt);
    }
    
    console.log('📊 ===========================\n');
    
    res.status(200).send({
      message: applications.length > 0 ? 'Applications retrieved successfully' : 'No applications found in database',
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('❌ Error retrieving applications:', error);
    res.status(500).send({ 
      message: 'Failed to retrieve applications', 
      error: error.message,
      count: 0,
      data: []
    });
  }
});

// API Endpoint to view specific application by ID
app.get('/api/applications/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).send({ message: 'Application not found' });
    }
    res.status(200).send({
      message: 'Application retrieved successfully',
      data: application
    });
  } catch (error) {
    console.error('Error retrieving application:', error);
    res.status(500).send({ message: 'Failed to retrieve application', error: error.message });
  }
});

// API Endpoint to search applications by account number
app.get('/api/search/:accountNumber', async (req, res) => {
  try {
    const application = await Application.findOne({ accountNumber: req.params.accountNumber });
    if (!application) {
      return res.status(404).send({ message: 'Account not found' });
    }
    res.status(200).send({
      message: 'Account found successfully',
      data: application
    });
  } catch (error) {
    console.error('Error searching account:', error);
    res.status(500).send({ message: 'Failed to search account', error: error.message });
  }
});

// API Endpoint to get database statistics
app.get('/api/stats', async (req, res) => {
  try {
    const totalApplications = await Application.countDocuments();
    const savingsAccounts = await Application.countDocuments({ accountType: 'savings' });
    const currentAccounts = await Application.countDocuments({ accountType: 'current' });
    const studentAccounts = await Application.countDocuments({ accountType: 'student' });
    
    const recentApplications = await Application.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('fullName accountNumber accountType createdAt');
    
    res.status(200).send({
      message: 'Statistics retrieved successfully',
      stats: {
        totalApplications,
        accountTypes: {
          savings: savingsAccounts,
          current: currentAccounts,
          student: studentAccounts
        },
        recentApplications
      }
    });
  } catch (error) {
    console.error('Error retrieving statistics:', error);
    res.status(500).send({ message: 'Failed to retrieve statistics', error: error.message });
  }
});

// API Endpoint to clear all data (for testing purposes)
app.delete('/api/applications/clear', async (req, res) => {
  try {
    console.log('🗑️ Clearing all applications from database...');
    const result = await Application.deleteMany({});
    console.log(`🗑️ Cleared ${result.deletedCount} applications`);
    
    res.status(200).send({
      message: `Successfully cleared ${result.deletedCount} applications from database`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('❌ Error clearing applications:', error);
    res.status(500).send({ message: 'Failed to clear applications', error: error.message });
  }
});

// API Endpoint to search loan applications by account number
app.get('/api/loans/account/:accountNumber', async (req, res) => {
  try {
    console.log(`\n🔍 SEARCHING LOANS FOR ACCOUNT: ${req.params.accountNumber}`);
    const loans = await LoanApplication.find({ accountNumber: req.params.accountNumber }).sort({ createdAt: -1 });
    
    console.log(`📊 Found ${loans.length} loan applications for account ${req.params.accountNumber}`);
    
    if (loans.length === 0) {
      return res.status(404).send({ 
        message: 'No loan applications found for this account number',
        count: 0,
        data: []
      });
    }
    
    res.status(200).send({
      message: `Found ${loans.length} loan application${loans.length !== 1 ? 's' : ''} for account ${req.params.accountNumber}`,
      count: loans.length,
      data: loans
    });
  } catch (error) {
    console.error('❌ Error searching loans by account:', error);
    res.status(500).send({ message: 'Failed to search loans', error: error.message });
  }
});

// API Endpoint to search card applications by account number
app.get('/api/cards/account/:accountNumber', async (req, res) => {
  try {
    console.log(`\n🔍 SEARCHING CARDS FOR ACCOUNT: ${req.params.accountNumber}`);
    const cards = await CardApplication.find({ accountNumber: req.params.accountNumber }).sort({ createdAt: -1 });
    
    console.log(`📊 Found ${cards.length} card applications for account ${req.params.accountNumber}`);
    
    if (cards.length === 0) {
      return res.status(404).send({ 
        message: 'No card applications found for this account number',
        count: 0,
        data: []
      });
    }
    
    res.status(200).send({
      message: `Found ${cards.length} card application${cards.length !== 1 ? 's' : ''} for account ${req.params.accountNumber}`,
      count: cards.length,
      data: cards
    });
  } catch (error) {
    console.error('❌ Error searching cards by account:', error);
    res.status(500).send({ message: 'Failed to search cards', error: error.message });
  }
});
app.post('/api/loan-apply', async (req, res) => {
  try {
    console.log('\n💰 =========================');
    console.log('💰 LOAN APPLICATION RECEIVED');
    console.log('💰 =========================');
    console.log('💰 Raw loan data received:', JSON.stringify(req.body, null, 2));
    
    // Generate unique application ID
    const applicationId = `LOAN${Date.now().toString().slice(-8)}`;
    
    // Calculate EMI
    const { loanAmount, loanTenure, loanType } = req.body;
    const interestRates = {
      car: 7.5, home: 6.8, personal: 10.5,
      health: 9.5, business: 8.5, education: 8.0
    };
    const rate = interestRates[loanType] || 10;
    const monthlyRate = rate / 100 / 12;
    const totalMonths = loanTenure * 12;
    const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
    
    // Process the loan application data
    const loanApplicationData = {
      ...req.body,
      applicationId: applicationId,
      estimatedEMI: Math.round(emi),
      interestRate: rate,
      status: 'Under Review'
    };
    
    console.log('💰 Processed loan application:', JSON.stringify(loanApplicationData, null, 2));
    
    const loanApplication = new LoanApplication(loanApplicationData);
    const savedLoanApplication = await loanApplication.save();
    
    console.log('✅ Loan application saved successfully!');
    console.log('✅ Application ID:', savedLoanApplication.applicationId);
    console.log('💰 =========================\n');
    
    res.status(201).send({
      message: 'Loan application submitted successfully!',
      applicationDetails: {
        applicationId: savedLoanApplication.applicationId,
        loanType: savedLoanApplication.loanType,
        loanAmount: savedLoanApplication.loanAmount,
        estimatedEMI: savedLoanApplication.estimatedEMI,
        status: savedLoanApplication.status
      }
    });
  } catch (error) {
    console.error('❌ Error saving loan application:', error);
    res.status(400).send({ message: 'Failed to submit loan application', error: error.message });
  }
});

// Get all loan applications
app.get('/api/loans', async (req, res) => {
  try {
    const loans = await LoanApplication.find().sort({ createdAt: -1 });
    res.status(200).send({
      message: 'Loan applications retrieved successfully',
      count: loans.length,
      data: loans
    });
  } catch (error) {
    console.error('Error retrieving loan applications:', error);
    res.status(500).send({ message: 'Failed to retrieve loan applications', error: error.message });
  }
});

// Get loans by account number
app.get('/api/loans/account/:accountNumber', async (req, res) => {
  try {
    const loans = await LoanApplication.find({ accountNumber: req.params.accountNumber });
    res.status(200).send({
      message: loans.length > 0 ? 'Loans found for account' : 'No loans found for this account',
      count: loans.length,
      data: loans
    });
  } catch (error) {
    console.error('Error retrieving loans by account:', error);
    res.status(500).send({ message: 'Failed to retrieve loans', error: error.message });
  }
});

// CARD APPLICATION ENDPOINTS
// Submit debit card application
app.post('/api/debit-card-apply', async (req, res) => {
  try {
    console.log('\n💳 =============================');
    console.log('💳 DEBIT CARD APPLICATION RECEIVED');
    console.log('💳 =============================');
    console.log('💳 Raw debit card data received:', JSON.stringify(req.body, null, 2));
    
    // Generate unique application ID and card details
    const applicationId = `DEBIT${Date.now().toString().slice(-8)}`;
    const cardNumber = `5432${Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0')}`;
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 5);
    const cvv = Math.floor(Math.random() * 900 + 100).toString();
    
    // Process the debit card application data
    const debitCardData = {
      cardType: 'debit',
      cardVariant: req.body.selectedCardType || 'classic',
      applicationId: applicationId,
      
      // Personal Information
      fullName: req.body.fullName,
      mobileNumber: req.body.mobileNumber,
      emailAddress: req.body.emailAddress,
      dateOfBirth: new Date(req.body.dateOfBirth),
      panNumber: req.body.panNumber,
      aadharNumber: req.body.aadharNumber,
      address: req.body.address,
      city: req.body.city,
      pinCode: req.body.pinCode,
      
      // Employment Details
      employmentType: req.body.employmentType,
      companyName: req.body.companyName,
      monthlyIncome: parseInt(req.body.monthlyIncome) || 0,
      bankRelationship: req.body.bankRelationship,
      accountNumber: req.body.accountNumber || '',
      
      // Card Preferences
      withdrawalLimit: parseInt(req.body.withdrawalLimit) || 50000,
      shoppingLimit: parseInt(req.body.shoppingLimit) || 100000,
      internationalUsage: req.body.internationalUsage || 'enabled',
      smsAlerts: req.body.smsAlerts || 'enabled',
      
      // Generated Card Details
      cardNumber: cardNumber,
      expiryDate: expiryDate,
      cvv: cvv,
      
      // Application Status
      status: 'Approved', // Auto-approve for demo
      applicationDate: new Date(),
      approvalDate: new Date()
    };
    
    console.log('💳 Processed debit card application:', JSON.stringify(debitCardData, null, 2));
    
    const cardApplication = new CardApplication(debitCardData);
    const savedCardApplication = await cardApplication.save();
    
    console.log('✅ Debit card application saved successfully!');
    console.log('✅ Application ID:', savedCardApplication.applicationId);
    console.log('✅ Card Number:', savedCardApplication.cardNumber);
    console.log('💳 =============================\n');
    
    res.status(201).send({
      message: 'Debit card application submitted successfully!',
      applicationDetails: {
        applicationId: savedCardApplication.applicationId,
        cardType: 'debit',
        cardVariant: savedCardApplication.cardVariant,
        applicantName: savedCardApplication.fullName,
        status: savedCardApplication.status
      },
      cardDetails: {
        cardNumber: savedCardApplication.cardNumber,
        expiryDate: savedCardApplication.expiryDate.toLocaleDateString(),
        cvv: savedCardApplication.cvv,
        withdrawalLimit: savedCardApplication.withdrawalLimit,
        shoppingLimit: savedCardApplication.shoppingLimit
      }
    });
  } catch (error) {
    console.error('❌ Error saving debit card application:', error);
    res.status(400).send({ message: 'Failed to submit debit card application', error: error.message });
  }
});

// Submit credit card application
app.post('/api/credit-card-apply', async (req, res) => {
  try {
    console.log('\n💳 ==============================');
    console.log('💳 CREDIT CARD APPLICATION RECEIVED');
    console.log('💳 ==============================');
    console.log('💳 Raw credit card data received:', JSON.stringify(req.body, null, 2));
    
    // Generate unique application ID and card details
    const applicationId = `CREDIT${Date.now().toString().slice(-8)}`;
    const cardNumber = `4321${Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0')}`;
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 5);
    const cvv = Math.floor(Math.random() * 900 + 100).toString();
    
    // Set card limit based on variant
    const limits = {
      classic: 200000,
      gold: 500000,
      platinum: 1000000
    };
    const cardLimit = limits[req.body.selectedCardType] || 100000;
    
    // Process the credit card application data
    const creditCardData = {
      cardType: 'credit',
      cardVariant: req.body.selectedCardType || 'classic',
      applicationId: applicationId,
      
      // Personal Information
      fullName: req.body.fullName,
      mobileNumber: req.body.mobileNumber,
      emailAddress: req.body.emailAddress,
      dateOfBirth: new Date(req.body.dateOfBirth),
      panNumber: req.body.panNumber,
      aadharNumber: req.body.aadharNumber,
      presentAddress: req.body.presentAddress,
      city: req.body.city,
      pinCode: req.body.pinCode,
      
      // Employment Details
      employmentType: req.body.employmentType,
      companyName: req.body.companyName,
      designation: req.body.designation,
      workExperience: req.body.workExperience,
      officeAddress: req.body.officeAddress,
      
      // Financial Information
      monthlyIncome: parseInt(req.body.monthlyIncome) || 0,
      otherIncome: parseInt(req.body.otherIncome) || 0,
      existingCards: parseInt(req.body.existingCards) || 0,
      existingLimit: parseInt(req.body.existingLimit) || 0,
      monthlyEMI: parseInt(req.body.monthlyEMI) || 0,
      preferredLimit: parseInt(req.body.preferredLimit) || 100000,
      
      // Banking Information
      bankRelationship: req.body.bankRelationship,
      accountNumber: req.body.accountNumber || '',
      
      // Generated Card Details
      cardNumber: cardNumber,
      expiryDate: expiryDate,
      cvv: cvv,
      cardLimit: cardLimit,
      
      // Application Status
      status: 'Approved', // Auto-approve for demo
      applicationDate: new Date(),
      approvalDate: new Date()
    };
    
    console.log('💳 Processed credit card application:', JSON.stringify(creditCardData, null, 2));
    
    const cardApplication = new CardApplication(creditCardData);
    const savedCardApplication = await cardApplication.save();
    
    console.log('✅ Credit card application saved successfully!');
    console.log('✅ Application ID:', savedCardApplication.applicationId);
    console.log('✅ Card Number:', savedCardApplication.cardNumber);
    console.log('💳 ==============================\n');
    
    res.status(201).send({
      message: 'Credit card application submitted successfully!',
      applicationDetails: {
        applicationId: savedCardApplication.applicationId,
        cardType: 'credit',
        cardVariant: savedCardApplication.cardVariant,
        applicantName: savedCardApplication.fullName,
        status: savedCardApplication.status
      },
      cardDetails: {
        cardNumber: savedCardApplication.cardNumber,
        expiryDate: savedCardApplication.expiryDate.toLocaleDateString(),
        cvv: savedCardApplication.cvv,
        cardLimit: savedCardApplication.cardLimit
      }
    });
  } catch (error) {
    console.error('❌ Error saving credit card application:', error);
    res.status(400).send({ message: 'Failed to submit credit card application', error: error.message });
  }
});

// API Endpoint to handle generic card application submission (backward compatibility)
app.post('/api/card-apply', async (req, res) => {
  try {
    console.log('\n💳 =========================');
    console.log('💳 CARD APPLICATION RECEIVED');
    console.log('💳 =========================');
    console.log('💳 Raw card data received:', JSON.stringify(req.body, null, 2));
    
    // Generate unique application ID and card details
    const applicationId = `CARD${Date.now().toString().slice(-8)}`;
    const cardNumber = `4532${Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0')}`;
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 5);
    const cvv = Math.floor(Math.random() * 900 + 100).toString();
    
    // Set card limit based on type and variant
    let cardLimit = 0;
    if (req.body.cardType === 'credit') {
      const limits = {
        classic: 100000,
        platinum: 500000,
        premium: 1000000
      };
      cardLimit = limits[req.body.cardVariant] || 50000;
    }
    
    // Process the card application data
    const cardApplicationData = {
      ...req.body,
      applicationId: applicationId,
      cardNumber: cardNumber,
      expiryDate: expiryDate,
      cvv: cvv,
      cardLimit: cardLimit,
      status: 'Approved' // Auto-approve for demo
    };
    
    console.log('💳 Processed card application:', JSON.stringify(cardApplicationData, null, 2));
    
    const cardApplication = new CardApplication(cardApplicationData);
    const savedCardApplication = await cardApplication.save();
    
    console.log('✅ Card application saved successfully!');
    console.log('✅ Application ID:', savedCardApplication.applicationId);
    console.log('💳 =========================\n');
    
    res.status(201).send({
      message: 'Card application submitted successfully!',
      cardDetails: {
        applicationId: savedCardApplication.applicationId,
        cardType: savedCardApplication.cardType,
        cardVariant: savedCardApplication.cardVariant,
        cardNumber: savedCardApplication.cardNumber,
        expiryDate: savedCardApplication.expiryDate,
        cvv: savedCardApplication.cvv,
        cardLimit: savedCardApplication.cardLimit,
        status: savedCardApplication.status
      }
    });
  } catch (error) {
    console.error('❌ Error saving card application:', error);
    res.status(400).send({ message: 'Failed to submit card application', error: error.message });
  }
});

// Get all card applications
app.get('/api/cards', async (req, res) => {
  try {
    const cards = await CardApplication.find().sort({ createdAt: -1 });
    res.status(200).send({
      message: 'Card applications retrieved successfully',
      count: cards.length,
      data: cards
    });
  } catch (error) {
    console.error('Error retrieving card applications:', error);
    res.status(500).send({ message: 'Failed to retrieve card applications', error: error.message });
  }
});

// Get loans by account number
app.get('/api/loans/account/:accountNumber', async (req, res) => {
  try {
    console.log(`🔍 Searching for loans for account: ${req.params.accountNumber}`);
    const loans = await LoanApplication.find({ 
      $or: [
        { accountNumber: req.params.accountNumber },
        { 'personalInfo.accountNumber': req.params.accountNumber }
      ]
    }).sort({ createdAt: -1 });
    
    console.log(`📊 Found ${loans.length} loan(s) for account ${req.params.accountNumber}`);
    
    res.status(200).send({
      message: loans.length > 0 ? 'Loans found for account' : 'No loans found for this account',
      count: loans.length,
      data: loans
    });
  } catch (error) {
    console.error('❌ Error retrieving loans by account:', error);
    res.status(500).send({ message: 'Failed to retrieve loans', error: error.message });
  }
});

// Get cards by account number
app.get('/api/cards/account/:accountNumber', async (req, res) => {
  try {
    const cards = await CardApplication.find({ accountNumber: req.params.accountNumber });
    res.status(200).send({
      message: cards.length > 0 ? 'Cards found for account' : 'No cards found for this account',
      count: cards.length,
      data: cards
    });
  } catch (error) {
    console.error('Error retrieving cards by account:', error);
    res.status(500).send({ message: 'Failed to retrieve cards', error: error.message });
  }
});

// INTERNET BANKING ENDPOINTS
// Register for internet banking
app.post('/api/internet-banking/register', async (req, res) => {
  try {
    console.log('🌐 Internet banking registration received:');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    const {
      accountNumber,
      fullName,
      mobileNumber,
      emailAddress,
      username,
      password,
      smsAlerts,
      emailAlerts
    } = req.body;
    
    // Validate required fields
    if (!accountNumber || !fullName || !mobileNumber || !emailAddress || !username || !password) {
      return res.status(400).send({ 
        message: 'Missing required fields', 
        required: ['accountNumber', 'fullName', 'mobileNumber', 'emailAddress', 'username', 'password']
      });
    }
    
    // Check if account exists in Applications collection
    const account = await Application.findOne({ accountNumber: accountNumber });
    if (!account) {
      console.log('❌ Account not found in database:', accountNumber);
      return res.status(404).send({ 
        message: 'Account not found. Please verify your account number and ensure you have an active account with us.' 
      });
    }
    
    console.log('✅ Account found:', account.fullName, account.mobile);
    
    // Strict validation: mobile number must match exactly
    if (account.mobile !== mobileNumber) {
      console.log('❌ Mobile mismatch - Database:', account.mobile, 'Input:', mobileNumber);
      return res.status(400).send({ 
        message: `Mobile number does not match our records. Expected: ${account.mobile}, Received: ${mobileNumber}` 
      });
    }
    
    // Full name validation (case-insensitive but must match)
    if (account.fullName.toLowerCase().trim() !== fullName.toLowerCase().trim()) {
      console.log('❌ Name mismatch - Database:', account.fullName, 'Input:', fullName);
      return res.status(400).send({ 
        message: `Full name does not match our records. Expected: ${account.fullName}, Received: ${fullName}` 
      });
    }
    
    // Email validation (case-insensitive)
    if (account.email.toLowerCase().trim() !== emailAddress.toLowerCase().trim()) {
      console.log('❌ Email mismatch - Database:', account.email, 'Input:', emailAddress);
      return res.status(400).send({ 
        message: `Email address does not match our records. Expected: ${account.email}, Received: ${emailAddress}` 
      });
    }
    
    // Check if username already exists
    const existingUser = await InternetBanking.findOne({ username: username });
    if (existingUser) {
      return res.status(400).send({ 
        message: 'Username already exists. Please choose a different username.' 
      });
    }
    
    // Check if account already has internet banking
    const existingRegistration = await InternetBanking.findOne({ accountNumber: accountNumber });
    if (existingRegistration) {
      return res.status(400).send({ 
        message: 'Internet banking is already registered for this account. Please use the login page.' 
      });
    }
    
    // Create internet banking registration
    const internetBankingData = {
      accountNumber: accountNumber,
      fullName: account.fullName, // Use validated name from account
      mobileNumber: account.mobile, // Use validated mobile from account
      emailAddress: account.email, // Use validated email from account
      dateOfBirth: account.dateOfBirth || new Date('1990-01-01'), // Use account DOB or default
      username: username,
      password: password, // In production, hash this password
      securityQuestion: 'What is your first school name?', // Default security question
      securityAnswer: 'Infinity Public School', // Default answer
      status: 'Active',
      registrationDate: new Date(),
      smsAlerts: smsAlerts || true,
      emailAlerts: emailAlerts || true
    };
    
    console.log('💾 Creating internet banking record:', {
      accountNumber: internetBankingData.accountNumber,
      username: internetBankingData.username,
      fullName: internetBankingData.fullName
    });
    
    const internetBanking = new InternetBanking(internetBankingData);
    const savedRegistration = await internetBanking.save();
    
    console.log('✅ Internet banking registration successful!');
    console.log('Saved registration ID:', savedRegistration._id);
    
    res.status(201).send({
      message: 'Internet banking registration successful!',
      registrationDetails: {
        username: savedRegistration.username,
        accountNumber: savedRegistration.accountNumber,
        fullName: savedRegistration.fullName,
        status: savedRegistration.status,
        registrationDate: savedRegistration.registrationDate
      }
    });
  } catch (error) {
    console.error('❌ Error in internet banking registration:');
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).send({ 
        message: `${field} already exists. Please choose a different ${field}.` 
      });
    }
    
    res.status(500).send({ 
      message: 'Failed to register for internet banking', 
      error: error.message,
      details: 'Please check if the database is running and try again.'
    });
  }
});

// Login to internet banking
app.post('/api/internet-banking/login', async (req, res) => {
  try {
    console.log('🌐 Internet banking login attempt:', req.body.username);
    
    const { username, password } = req.body;
    
    // Find user by username
    const user = await InternetBanking.findOne({ username: username });
    if (!user) {
      return res.status(401).send({ message: 'Invalid username or password' });
    }
    
    // Verify password (in production, use proper password hashing)
    if (user.password !== password) {
      return res.status(401).send({ message: 'Invalid username or password' });
    }
    
    // Check account status
    if (user.status !== 'Active') {
      return res.status(403).send({ message: 'Account is suspended or blocked' });
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Get account details
    const account = await Application.findOne({ accountNumber: user.accountNumber });
    
    console.log('✅ Internet banking login successful!');
    
    res.status(200).send({
      message: 'Login successful',
      userDetails: {
        username: user.username,
        fullName: user.fullName,
        accountNumber: user.accountNumber,
        lastLogin: user.lastLogin,
        accountBalance: account ? account.balance : 0,
        accountType: account ? account.accountType : 'Unknown'
      }
    });
  } catch (error) {
    console.error('❌ Error in internet banking login:', error);
    res.status(500).send({ message: 'Login failed', error: error.message });
  }
});

// Get all internet banking registrations (for admin/debugging)
app.get('/api/internet-banking/registrations', async (req, res) => {
  try {
    const registrations = await InternetBanking.find().sort({ createdAt: -1 });
    
    // Remove sensitive information for security
    const safeRegistrations = registrations.map(reg => ({
      _id: reg._id,
      username: reg.username,
      accountNumber: reg.accountNumber,
      fullName: reg.fullName,
      mobileNumber: reg.mobileNumber,
      emailAddress: reg.emailAddress,
      status: reg.status,
      registrationDate: reg.registrationDate,
      lastLogin: reg.lastLogin,
      // Don't include password or security details
    }));
    
    console.log(`📊 Found ${registrations.length} internet banking registrations`);
    
    res.status(200).send({
      message: `Found ${registrations.length} internet banking registrations`,
      count: registrations.length,
      data: safeRegistrations
    });
  } catch (error) {
    console.error('❌ Error retrieving internet banking registrations:', error);
    res.status(500).send({ message: 'Failed to retrieve registrations', error: error.message });
  }
});

// Get account details for internet banking
app.get('/api/internet-banking/account/:accountNumber', async (req, res) => {
  try {
    const account = await Application.findOne({ accountNumber: req.params.accountNumber });
    if (!account) {
      return res.status(404).send({ message: 'Account not found' });
    }
    
    // Get loans and cards for this account
    const loans = await LoanApplication.find({ accountNumber: req.params.accountNumber });
    const cards = await CardApplication.find({ accountNumber: req.params.accountNumber });
    
    res.status(200).send({
      message: 'Account details retrieved successfully',
      accountDetails: {
        accountNumber: account.accountNumber,
        fullName: account.fullName,
        accountType: account.accountType,
        balance: account.balance,
        ifscCode: account.ifscCode,
        branchCode: account.branchCode,
        mobile: account.mobile,
        email: account.email,
        loans: loans,
        cards: cards
      }
    });
  } catch (error) {
    console.error('❌ Error retrieving account details:', error);
    res.status(500).send({ message: 'Failed to retrieve account details', error: error.message });
  }
});

// Money transfer endpoint
app.post('/api/internet-banking/transfer', async (req, res) => {
  try {
    console.log('💸 Money transfer request:', req.body);
    
    const { fromAccount, toAccount, amount, purpose, transactionPassword, username } = req.body;
    
    // Get user by username to validate transaction password
    const user = await InternetBanking.findOne({ username: username });
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    
    // Check if user has set a transaction password
    if (!user.transactionPassword) {
      return res.status(400).send({ 
        message: 'Transaction password not set. Please set your transaction password in Profile Settings.' 
      });
    }
    
    // Validate transaction password
    if (user.transactionPassword !== transactionPassword) {
      return res.status(401).send({ message: 'Invalid transaction password' });
    }
    
    // Get sender account
    const senderAccount = await Application.findOne({ accountNumber: fromAccount });
    if (!senderAccount) {
      return res.status(404).send({ message: 'Sender account not found' });
    }
    
    // Check balance
    if (senderAccount.balance < amount) {
      return res.status(400).send({ message: 'Insufficient balance' });
    }
    
    // Get receiver account (optional verification)
    const receiverAccount = await Application.findOne({ accountNumber: toAccount });
    
    // Update sender balance
    senderAccount.balance -= amount;
    await senderAccount.save();
    
    // Update receiver balance if account exists
    if (receiverAccount) {
      receiverAccount.balance += amount;
      await receiverAccount.save();
    }
    
    // Generate transaction ID
    const transactionId = `TXN${Date.now()}`;
    
    // Store transaction record
    const transaction = new Transaction({
      transactionId: transactionId,
      fromAccount: fromAccount,
      toAccount: toAccount,
      amount: amount,
      purpose: purpose,
      type: 'debit',
      description: `Transfer to ${toAccount}`,
      newBalance: senderAccount.balance
    });
    
    await transaction.save();
    
    // Also create credit transaction for receiver if account exists
    if (receiverAccount) {
      const creditTransaction = new Transaction({
        transactionId: `TXN${Date.now() + 1}`,
        fromAccount: fromAccount,
        toAccount: toAccount,
        amount: amount,
        purpose: purpose,
        type: 'credit',
        description: `Transfer from ${fromAccount}`,
        newBalance: receiverAccount.balance
      });
      
      await creditTransaction.save();
    }
    
    console.log('✅ Money transfer successful!');
    
    res.status(200).send({
      message: 'Transfer completed successfully',
      transactionDetails: {
        transactionId: transactionId,
        fromAccount: fromAccount,
        toAccount: toAccount,
        amount: amount,
        purpose: purpose,
        newBalance: senderAccount.balance,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('❌ Error in money transfer:', error);
    res.status(500).send({ message: 'Transfer failed', error: error.message });
  }
});

// Get transaction history
app.get('/api/internet-banking/transactions/:accountNumber', async (req, res) => {
  try {
    const accountNumber = req.params.accountNumber;
    
    // Get real transaction history from database
    const transactions = await Transaction.find({
      $or: [
        { fromAccount: accountNumber },
        { toAccount: accountNumber }
      ]
    }).sort({ timestamp: -1 }).limit(50);
    
    // Transform transactions to frontend format
    const formattedTransactions = transactions.map(transaction => ({
      id: transaction.transactionId,
      date: transaction.timestamp.toISOString(),
      description: transaction.description,
      type: transaction.fromAccount === accountNumber ? 'debit' : 'credit',
      amount: transaction.amount,
      balance: transaction.newBalance,
      status: transaction.status,
      category: transaction.category
    }));
    
    // Add some sample transactions if no real transactions exist
    if (formattedTransactions.length === 0) {
      const mockTransactions = [
        {
          id: 'TXN001',
          date: new Date().toISOString(),
          description: 'Account Opening Credit',
          type: 'credit',
          amount: 1000,
          balance: 1000,
          status: 'completed',
          category: 'income'
        }
      ];
      
      res.status(200).send({
        message: 'Transaction history retrieved successfully',
        transactions: mockTransactions
      });
    } else {
      res.status(200).send({
        message: 'Transaction history retrieved successfully',
        transactions: formattedTransactions
      });
    }
  } catch (error) {
    console.error('❌ Error retrieving transactions:', error);
    res.status(500).send({ message: 'Failed to retrieve transactions', error: error.message });
  }
});

// Update profile information
app.put('/api/internet-banking/profile/:accountNumber', async (req, res) => {
  try {
    const account = await Application.findOne({ accountNumber: req.params.accountNumber });
    if (!account) {
      return res.status(404).send({ message: 'Account not found' });
    }
    
    // Update allowed fields
    const allowedUpdates = ['mobile', 'email'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field]) {
        updates[field] = req.body[field];
      }
    });
    
    await Application.updateOne({ accountNumber: req.params.accountNumber }, updates);
    
    res.status(200).send({
      message: 'Profile updated successfully',
      updatedFields: updates
    });
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    res.status(500).send({ message: 'Failed to update profile', error: error.message });
  }
});

// Change password
app.put('/api/internet-banking/change-password', async (req, res) => {
  try {
    const { username, currentPassword, newPassword } = req.body;
    
    const user = await InternetBanking.findOne({ username: username });
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    
    // Verify current password
    if (user.password !== currentPassword) {
      return res.status(401).send({ message: 'Current password is incorrect' });
    }
    
    // Update password (in production, hash the password)
    user.password = newPassword;
    await user.save();
    
    res.status(200).send({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('❌ Error changing password:', error);
    res.status(500).send({ message: 'Failed to change password', error: error.message });
  }
});

// Set or change transaction password
app.put('/api/internet-banking/set-transaction-password', async (req, res) => {
  try {
    const { username, transactionPassword } = req.body;
    
    // Validate transaction password format (4 digits)
    if (!transactionPassword || !/^[0-9]{4}$/.test(transactionPassword)) {
      return res.status(400).send({ 
        message: 'Transaction password must be exactly 4 digits' 
      });
    }
    
    const user = await InternetBanking.findOne({ username: username });
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    
    // Update transaction password
    user.transactionPassword = transactionPassword;
    await user.save();
    
    console.log('✅ Transaction password set for user:', username);
    
    res.status(200).send({ 
      message: 'Transaction password set successfully',
      hasTransactionPassword: true
    });
  } catch (error) {
    console.error('❌ Error setting transaction password:', error);
    res.status(500).send({ message: 'Failed to set transaction password', error: error.message });
  }
});

// Check if user has transaction password set
app.get('/api/internet-banking/has-transaction-password/:username', async (req, res) => {
  try {
    const user = await InternetBanking.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    
    res.status(200).send({ 
      hasTransactionPassword: !!user.transactionPassword
    });
  } catch (error) {
    console.error('❌ Error checking transaction password status:', error);
    res.status(500).send({ message: 'Failed to check transaction password status', error: error.message });
  }
});

// Upload profile image
app.post('/api/internet-banking/profile-image/:accountNumber', upload.single('profileImage'), async (req, res) => {
  try {
    console.log('🖼️ Profile image upload request for account:', req.params.accountNumber);
    
    if (!req.file) {
      return res.status(400).send({ message: 'No image file provided' });
    }
    
    const accountNumber = req.params.accountNumber;
    const imageUrl = `/uploads/profile-images/${req.file.filename}`;
    
    // Update the user's profile image in the database
    const account = await Application.findOne({ accountNumber: accountNumber });
    if (!account) {
      // Delete uploaded file if account not found
      fs.unlinkSync(req.file.path);
      return res.status(404).send({ message: 'Account not found' });
    }
    
    // Delete old profile image if exists
    if (account.profileImage && account.profileImage !== imageUrl) {
      const oldImagePath = path.join(__dirname, '..', account.profileImage);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }
    
    // Update account with new profile image
    account.profileImage = imageUrl;
    await account.save();
    
    console.log('✅ Profile image uploaded successfully:', imageUrl);
    
    res.status(200).send({
      message: 'Profile image uploaded successfully',
      imageUrl: imageUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error('❌ Error uploading profile image:', error);
    
    // Delete uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).send({ message: 'Failed to upload profile image', error: error.message });
  }
});

// Get profile image
app.get('/api/internet-banking/profile-image/:accountNumber', async (req, res) => {
  try {
    const account = await Application.findOne({ accountNumber: req.params.accountNumber });
    if (!account) {
      return res.status(404).send({ message: 'Account not found' });
    }
    
    if (!account.profileImage) {
      return res.status(404).send({ message: 'No profile image found' });
    }
    
    res.status(200).send({
      message: 'Profile image found',
      imageUrl: account.profileImage
    });
  } catch (error) {
    console.error('❌ Error retrieving profile image:', error);
    res.status(500).send({ message: 'Failed to retrieve profile image', error: error.message });
  }
});

// Delete profile image
app.delete('/api/internet-banking/profile-image/:accountNumber', async (req, res) => {
  try {
    const account = await Application.findOne({ accountNumber: req.params.accountNumber });
    if (!account) {
      return res.status(404).send({ message: 'Account not found' });
    }
    
    if (!account.profileImage) {
      return res.status(404).send({ message: 'No profile image to delete' });
    }
    
    // Delete image file
    const imagePath = path.join(__dirname, '..', account.profileImage);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
    
    // Remove from database
    account.profileImage = undefined;
    await account.save();
    
    console.log('✅ Profile image deleted successfully');
    
    res.status(200).send({ message: 'Profile image deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting profile image:', error);
    res.status(500).send({ message: 'Failed to delete profile image', error: error.message });
  }
});

// Utility functions
function generateAccountNumber() {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `INFI${timestamp.slice(-6)}${random}`;
}

function generateApplicationId() {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
  return `APP${timestamp.slice(-6)}${random}`;
}

// CONSOLIDATED INTERNET BANKING LOGIN ENDPOINT (removed duplicate)

app.listen(port, () => {
  console.log('🚀 =================================');
  console.log('🚀 INFINITY BANK SERVER STARTED');
  console.log('🚀 =================================');
  console.log(`🚀 Server URL: http://localhost:${port}`);
  console.log(`🚀 Database Viewer: http://localhost:${port}/database-viewer`);
  console.log(`🚀 Health Check: http://localhost:${port}/api/health`);
  console.log(`🚀 MongoDB Status: ${mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ⚠️'}`);
  console.log('🚀 =================================');
  console.log('🚀 Ready to accept connections!');
  console.log('🚀 =================================\n');
});
