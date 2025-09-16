## 🏦 Internet Banking System - Complete Data Flow Documentation

### 📊 **Data Flow Architecture**

```
[Database Viewer] ← → [Registration] → [Login] → [Internet Banking Dashboard]
       ↑                     ↑            ↑              ↑
   [MongoDB DB] ← → [Backend API] ← → [Session] ← → [Live User Data]
```

### 🔄 **1. Registration Flow**

#### **Step 1: Account Verification**
- **User Input**: Account Number + Mobile Phone
- **Validation**: Real-time check against `/api/search/{accountNumber}`
- **Requirements**: Both account number AND mobile phone must match database
- **Data Source**: `Applications` collection (from database-viewer)

#### **Step 2: Registration Validation**
- **Additional Checks**: Full name and email must also match database records
- **Endpoint**: `POST /api/internet-banking/register`
- **Storage**: Creates record in `InternetBanking` collection
- **Redirect**: Auto-redirects to login page after 3 seconds

```javascript
// Registration validation logic
if (account.mobile !== req.body.mobileNumber) {
  return res.status(400).send({ 
    message: 'Mobile number does not match our records' 
  });
}
```

### 🔐 **2. Login Flow**

#### **Authentication Sources**
1. **Database Users**: Registered users from `InternetBanking` collection
2. **Demo Users**: Fallback for testing (demo123/Demo@123)

#### **Session Management**
```javascript
sessionStorage.setItem('currentUserId', userId);
sessionStorage.setItem('currentUserFullName', userDetails.fullName);
sessionStorage.setItem('currentUserAccount', userDetails.accountNumber);
sessionStorage.setItem('userAccountBalance', userDetails.accountBalance);
```

#### **New User Experience**
- **URL Parameter**: `?newuser=username` auto-fills login form
- **Focus Management**: Automatically focuses password field
- **Welcome Message**: Shows personalized greeting

### 🏛️ **3. Internet Banking Dashboard**

#### **Data Sources Integration**
```javascript
// Real-time data loading from multiple collections
async loadUserAccountData() {
  await this.loadAccountDetails(accountNumber);    // Applications collection
  await this.loadUserLoans(accountNumber);         // LoanApplications collection  
  await this.loadUserCards(accountNumber);         // CardApplications collection
}
```

#### **Sidebar Display**
- **Owner Name**: From `Applications.fullName`
- **User ID**: Internet banking username
- **Account Number**: Linked account from database
- **Live Balance**: Real-time from `Applications.balance`

#### **Loans Section**
- **Data Source**: `GET /api/loans/account/{accountNumber}`
- **Display**: Loan type, amount, EMI, status, application date
- **Empty State**: Shows "Apply for Loan" button when no loans exist
- **Real-time Refresh**: Updates when loans section is accessed

#### **Credit Cards Section**
- **Data Source**: `GET /api/cards/account/{accountNumber}` (cardType: 'credit')
- **Display**: Card variant, limits, outstanding amounts, due dates
- **Generated Data**: Creates realistic card numbers from application IDs
- **Empty State**: Shows "Apply for Credit Card" button

#### **Debit Cards Section**
- **Data Source**: `GET /api/cards/account/{accountNumber}` (cardType: 'debit')
- **Display**: Card variant, linked account, expiry dates
- **Generated Data**: Creates card numbers linked to account
- **Empty State**: Shows "Apply for Debit Card" button

### 🗃️ **4. Database Collections**

#### **Applications Collection** (Database Viewer Source)
```javascript
{
  accountNumber: "INFI123456789",
  fullName: "John Doe",
  mobile: "9876543210",
  email: "john@example.com",
  balance: 50000,
  accountType: "savings"
}
```

#### **InternetBanking Collection** (Registration Data)
```javascript
{
  username: "john123",
  password: "SecurePass123",
  accountNumber: "INFI123456789",
  fullName: "John Doe",
  status: "Active",
  lastLogin: "2024-09-08T17:00:00Z"
}
```

#### **LoanApplications Collection**
```javascript
{
  applicationId: "LOAN12345678",
  accountNumber: "INFI123456789",
  loanType: "home",
  loanAmount: 2500000,
  estimatedEMI: 25000,
  status: "Approved"
}
```

#### **CardApplications Collection**
```javascript
{
  applicationId: "CARD12345678",
  accountNumber: "INFI123456789",
  cardType: "credit",
  cardVariant: "Platinum",
  status: "Approved"
}
```

### 🔗 **5. API Endpoints**

#### **Registration & Authentication**
- `POST /api/internet-banking/register` - Register new user
- `POST /api/internet-banking/login` - Authenticate user
- `GET /api/search/{accountNumber}` - Verify account exists

#### **Data Retrieval**
- `GET /api/applications` - All accounts (database viewer)
- `GET /api/loans/account/{accountNumber}` - User's loans
- `GET /api/cards/account/{accountNumber}` - User's cards
- `GET /api/internet-banking/registrations` - All registrations (admin)

#### **Banking Operations**
- `POST /api/internet-banking/transfer` - Money transfer
- `PUT /api/internet-banking/change-password` - Password change

### 🚀 **6. User Journey Example**

1. **User opens account** → Data stored in `Applications` collection
2. **User registers for internet banking** → Validates against DB viewer → Creates `InternetBanking` record
3. **User applies for loan** → Creates `LoanApplications` record → Links to account number
4. **User applies for cards** → Creates `CardApplications` record → Links to account number  
5. **User logs into internet banking** → Shows all real data from connected collections

### 🛡️ **7. Security Features**

- **Multi-factor Validation**: Account number + mobile phone + name matching
- **Session Management**: 30-minute timeout with activity tracking
- **Password Security**: Validation requirements for strong passwords
- **CORS Protection**: Cross-origin request security
- **Data Sanitization**: Input validation and error handling

### 🎯 **8. Key Features Implemented**

✅ **Registration validates against DB viewer (account + phone)**  
✅ **Login uses username/password from registration database**  
✅ **Dashboard shows live user data from database viewer**  
✅ **Sidebar displays owner name, ID, and available balance**  
✅ **Loan section removed fake data, shows real applications**  
✅ **Debit card section removed fake data, shows real applications**  
✅ **Credit card section removed fake data, shows real applications**  
✅ **Seamless redirect flow from registration → login → dashboard**  
✅ **Real-time data refresh when sections are accessed**  
✅ **Empty states with application links when no data exists**

The system now provides a complete, database-driven internet banking experience with full integration between all components! 🎉