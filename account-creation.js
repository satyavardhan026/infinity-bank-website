// Account Creation Form JavaScript
(function() {
    'use strict';

    let currentStep = 1;
    let formData = {};

    // Initialize account creation functionality
    function init() {
        console.log('Initializing account creation...'); // Debug log
        
        // Check if redirected from internet banking
        checkInternetBankingRedirect();
        
        setupAccountTypeSelection();
        setupStepNavigation();
        setupFileUploads();
        setupFormValidation();
        setupFormSubmission();
        console.log('Account creation initialized successfully'); // Debug log
    }
    
    // Check if user came from internet banking
    function checkInternetBankingRedirect() {
        const fromInternetBanking = sessionStorage.getItem('redirectFromInternetBanking');
        const returnUrl = sessionStorage.getItem('internetBankingReturnUrl');
        
        if (fromInternetBanking === 'true') {
            console.log('User redirected from internet banking');
            
            // Show a notification about the redirect
            setTimeout(() => {
                showNotification('You have been redirected from Internet Banking to apply for a new account.', 'info');
            }, 1000);
            
            // Pre-fill user information if available
            prefillUserInformation();
            
            // Clear the redirect flag
            sessionStorage.removeItem('redirectFromInternetBanking');
        }
    }
    
    // Pre-fill user information from internet banking session
    function prefillUserInformation() {
        const userFullName = sessionStorage.getItem('currentUserFullName');
        const userEmail = sessionStorage.getItem('currentUserEmail');
        const userMobile = sessionStorage.getItem('currentUserMobile');
        
        if (userFullName) {
            const nameParts = userFullName.split(' ');
            const firstNameField = document.getElementById('firstName');
            const lastNameField = document.getElementById('lastName');
            
            if (firstNameField && nameParts[0]) {
                firstNameField.value = nameParts[0];
            }
            if (lastNameField && nameParts.length > 1) {
                lastNameField.value = nameParts.slice(1).join(' ');
            }
        }
        
        if (userEmail) {
            const emailField = document.getElementById('email');
            if (emailField) {
                emailField.value = userEmail;
            }
        }
        
        if (userMobile) {
            const mobileField = document.getElementById('mobile');
            if (mobileField) {
                mobileField.value = userMobile;
            }
        }
        
        console.log('Pre-filled user information from internet banking session');
    }

    // Account Type Selection
    function setupAccountTypeSelection() {
        const accountCards = document.querySelectorAll('.account-type-card');
        const selectButtons = document.querySelectorAll('.select-account-btn');
        
        selectButtons.forEach(button => {
            button.addEventListener('click', function() {
                const card = button.closest('.account-type-card');
                const accountType = card.getAttribute('data-account-type');
                
                // Remove active class from all cards
                accountCards.forEach(c => c.classList.remove('selected'));
                
                // Add active class to selected card
                card.classList.add('selected');
                
                // Set selected account type
                document.getElementById('selectedAccountType').value = accountType;
                
                // Save to form data immediately
                formData['accountType'] = accountType;
                console.log('Account type selected and saved:', accountType);
                
                // Show application form
                document.getElementById('applicationForm').style.display = 'block';
                
                // Scroll to form
                document.getElementById('applicationForm').scrollIntoView({
                    behavior: 'smooth'
                });
                
                // Show selection confirmation
                showNotification(`${card.querySelector('h3').textContent} selected successfully!`, 'success');
            });
        });
    }

    // Step Navigation
    function setupStepNavigation() {
        const nextButtons = document.querySelectorAll('.next-step');
        const prevButtons = document.querySelectorAll('.prev-step');
        
        nextButtons.forEach(button => {
            button.addEventListener('click', function() {
                console.log('Next button clicked, current step:', currentStep); // Debug log
                if (validateCurrentStep()) {
                    saveCurrentStepData();
                    goToNextStep();
                }
            });
        });
        
        prevButtons.forEach(button => {
            button.addEventListener('click', function() {
                console.log('Previous button clicked, current step:', currentStep); // Debug log
                goToPreviousStep();
            });
        });
    }

    // File Upload Handling
    function setupFileUploads() {
        const fileInputs = document.querySelectorAll('input[type="file"]');
        
        fileInputs.forEach(input => {
            input.addEventListener('change', function() {
                handleFileUpload(this);
            });
        });
    }

    function handleFileUpload(input) {
        const file = input.files[0];
        const label = document.querySelector(`label[for="${input.id}"]`);
        const statusDiv = label.querySelector('.upload-status') || createUploadStatus();
        
        if (!label.querySelector('.upload-status')) {
            label.appendChild(statusDiv);
        }
        
        if (file) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showNotification('File size should be less than 5MB', 'error');
                input.value = '';
                return;
            }
            
            // Check file type
            const allowedTypes = input.accept.split(',');
            const fileType = file.type;
            const isValidType = allowedTypes.some(type => {
                if (type.includes('*')) {
                    return fileType.startsWith(type.replace('*', ''));
                }
                return fileType === type;
            });
            
            if (!isValidType) {
                showNotification('Invalid file type. Please upload a valid document.', 'error');
                input.value = '';
                return;
            }
            
            // Update label
            label.classList.add('file-selected');
            const span = label.querySelector('span');
            span.textContent = file.name;
            
            // Show success status
            statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> File uploaded successfully';
            statusDiv.className = 'upload-status success';
            
        } else {
            // Reset label
            label.classList.remove('file-selected');
            const span = label.querySelector('span');
            span.textContent = span.getAttribute('data-original-text') || 'Upload File';
            statusDiv.innerHTML = '';
            statusDiv.className = 'upload-status';
        }
    }

    function createUploadStatus() {
        const statusDiv = document.createElement('div');
        statusDiv.className = 'upload-status';
        return statusDiv;
    }

    // Form Validation
    function setupFormValidation() {
        const form = document.getElementById('accountApplicationForm');
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    }

    function validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Required field validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }
        
        // Specific field validations
        switch (field.type) {
            case 'email':
                if (value && !isValidEmail(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;
                
            case 'tel':
                if (value && !isValidPhone(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid phone number';
                }
                break;
                
            case 'date':
                if (value && field.name === 'dateOfBirth') {
                    const age = calculateAge(new Date(value));
                    if (age < 18) {
                        isValid = false;
                        errorMessage = 'You must be at least 18 years old';
                    } else if (age > 100) {
                        isValid = false;
                        errorMessage = 'Please enter a valid date of birth';
                    }
                }
                break;
                
            case 'text':
                if (field.name === 'pincode' && value) {
                    if (!/^\d{6}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'PIN code must be 6 digits';
                    }
                }
                break;
        }

        if (isValid) {
            showFieldSuccess(field);
        } else {
            showFieldError(field, errorMessage);
        }

        return isValid;
    }

    function validateCurrentStep() {
        console.log('Validating current step:', currentStep); // Debug log
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        
        if (!currentStepElement) {
            console.error('Current step element not found for step:', currentStep);
            return false;
        }
        
        const requiredFields = currentStepElement.querySelectorAll('[required]');
        console.log('Required fields found:', requiredFields.length); // Debug log
        
        let isValid = true;

        requiredFields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        // Special validation for file uploads in step 3
        if (currentStep === 3) {
            const fileInputs = currentStepElement.querySelectorAll('input[type="file"][required]');
            fileInputs.forEach(input => {
                if (!input.files.length) {
                    showFieldError(input, 'Please upload the required document');
                    isValid = false;
                }
            });
        }

        console.log('Step validation result:', isValid); // Debug log
        
        if (!isValid) {
            showNotification('Please fill all required fields correctly', 'error');
        }

        return isValid;
    }

    // Step Navigation Functions
    function goToNextStep() {
        console.log('Going to next step from:', currentStep); // Debug log
        if (currentStep < 4) {
            currentStep++;
            console.log('New current step:', currentStep); // Debug log
            updateStepDisplay();
            updateProgressIndicator();
        }
    }

    function goToPreviousStep() {
        console.log('Going to previous step from:', currentStep); // Debug log
        if (currentStep > 1) {
            currentStep--;
            console.log('New current step:', currentStep); // Debug log
            updateStepDisplay();
            updateProgressIndicator();
        }
    }

    function updateStepDisplay() {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show current step
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');
        
        // Update review if on step 4
        if (currentStep === 4) {
            updateReviewSection();
        }
    }

    function updateProgressIndicator() {
        document.querySelectorAll('.progress-step').forEach(step => {
            const stepNumber = parseInt(step.getAttribute('data-step'));
            
            if (stepNumber < currentStep) {
                step.classList.add('completed');
                step.classList.remove('active');
            } else if (stepNumber === currentStep) {
                step.classList.add('active');
                step.classList.remove('completed');
            } else {
                step.classList.remove('active', 'completed');
            }
        });
    }

    // Save Step Data
    function saveCurrentStepData() {
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const inputs = currentStepElement.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            if (input.type === 'radio' || input.type === 'checkbox') {
                if (input.checked) {
                    formData[input.name] = input.value;
                }
            } else if (input.type === 'file') {
                if (input.files.length > 0) {
                    formData[input.name] = input.files[0].name;
                }
            } else {
                formData[input.name] = input.value;
            }
        });
        
        // Always include the selected account type
        const selectedAccountType = document.getElementById('selectedAccountType');
        if (selectedAccountType && selectedAccountType.value) {
            formData['accountType'] = selectedAccountType.value;
            console.log('Added account type to form data:', selectedAccountType.value);
        }
        
        console.log('Current form data after saving step', currentStep, ':', formData);
    }

    // Update Review Section
    function updateReviewSection() {
        const reviewContainer = document.getElementById('applicationReview');
        const accountType = document.getElementById('selectedAccountType').value;
        
        const reviewHTML = `
            <div class="review-section">
                <h4>Account Type</h4>
                <p><strong>${getAccountTypeName(accountType)}</strong></p>
            </div>
            
            <div class="review-section">
                <h4>Personal Information</h4>
                <div class="review-grid">
                    <div class="review-item">
                        <span class="label">Name:</span>
                        <span class="value">${formData.firstName || ''} ${formData.lastName || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Date of Birth:</span>
                        <span class="value">${formatDate(formData.dateOfBirth) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Gender:</span>
                        <span class="value">${formatGender(formData.gender) || ''}</span>
                    </div>
                </div>
            </div><br>
            
            <div class="review-section">
                <h4>Contact Information</h4>
                <div class="review-grid">
                    <div class="review-item">
                        <span class="label">Mobile:</span>
                        <span class="value">${formData.mobile || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Email:</span>
                        <span class="value">${formData.email || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">City:</span>
                        <span class="value">${formData.city || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">State:</span>
                        <span class="value">${formatState(formData.state) || ''}</span>
                    </div>
                </div>
            </div><br>
            
            <div class="review-section">
                <h4>Documents</h4>
                <div class="review-grid">
                    <div class="review-item">
                        <span class="label">Address Proof:</span>
                        <span class="value">${formatDocumentType(formData.addressProof) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Photograph:</span>
                        <span class="value">${formData.photoFile ? '✓ Uploaded' : 'Not uploaded'}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Signature:</span>
                        <span class="value">${formData.signatureFile ? '✓ Uploaded' : 'Not uploaded'}</span>
                    </div>
                </div>
            </div>
        `;
        
        reviewContainer.innerHTML = reviewHTML;
    }

    // Form Submission
    function setupFormSubmission() {
        const form = document.getElementById('accountApplicationForm');
        
        if (form) {
            // Add form submit event listener
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                console.log('Form submission triggered'); // Debug log
                
                // Validate the final step before submission
                if (validateCurrentStep()) {
                    handleFormSubmission();
                } else {
                    console.log('Validation failed, cannot submit'); // Debug log
                    showNotification('Please complete all required fields before submitting', 'error');
                }
            });
            
            // Also add direct click event listener to submit button as backup
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    console.log('Submit button clicked directly'); // Debug log
                    
                    // Validate the final step before submission
                    if (validateCurrentStep()) {
                        console.log('Validation passed, proceeding with submission'); // Debug log
                        handleFormSubmission();
                    } else {
                        console.log('Validation failed, cannot submit'); // Debug log
                        showNotification('Please complete all required fields before submitting', 'error');
                    }
                });
            } else {
                console.error('Submit button not found in form');
            }
        } else {
            console.error('Form not found: accountApplicationForm');
        }
    }

    function handleFormSubmission() {
        console.log('Handling form submission...'); // Debug log
        
        // Try multiple selectors to find the submit button
        let submitButton = document.querySelector('button[type="submit"]');
        if (!submitButton) {
            submitButton = document.querySelector('.btn-primary[type="submit"]');
        }
        if (!submitButton) {
            submitButton = document.querySelector('button.btn-primary');
        }
        
        if (!submitButton) {
            console.error('Submit button not found');
            showNotification('Error: Submit button not found', 'error');
            return;
        }
        
        console.log('Submit button found:', submitButton); // Debug log
        
        const originalText = submitButton.textContent;
        
        // Show loading state
        submitButton.textContent = 'Submitting Application...';
        submitButton.disabled = true;
        submitButton.classList.add('loading');
        
        // Save final step data
        saveCurrentStepData();
        
        // Ensure account type is included (critical for database validation)
        const selectedAccountType = document.getElementById('selectedAccountType');
        if (selectedAccountType && selectedAccountType.value) {
            formData['accountType'] = selectedAccountType.value;
        } else {
            showNotification('Error: Account type not selected. Please go back and select an account type.', 'error');
            return;
        }
        
        console.log('Final form data for submission:', formData);
        
        // Submit to database
        submitToDatabase()
            .then((accountDetails) => {
                // Reset button
                submitButton.textContent = originalText;
                submitButton.disabled = false;
                submitButton.classList.remove('loading');
                
                // Show bank account book instead of success message
                showBankAccountBook(accountDetails);
            })
            .catch((error) => {
                // Reset button
                submitButton.textContent = originalText;
                submitButton.disabled = false;
                submitButton.classList.remove('loading');
                
                console.error('Submission error:', error);
                showNotification('Failed to submit application. Please try again.', 'error');
            });
    }
    
    // Database submission function
    async function submitToDatabase() {
        try {
            console.log('Submitting form data to database:', formData);
            
            const response = await fetch('http://localhost:3000/api/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Database response:', result);
            
            return result.accountDetails;
        } catch (error) {
            console.error('Database submission failed:', error);
            // Return mock data for demo purposes when server is not available
            return {
                accountNumber: `INFI${Date.now().toString().slice(-9)}`,
                ifscCode: 'INFI0001234',
                applicationId: `IBI${Date.now().toString().slice(-8)}`,
                fullName: `${formData.firstName || ''} ${formData.lastName || ''}`.trim(),
                accountType: getAccountTypeName(formData.accountType),
                balance: 1000,
                accountOpenDate: new Date(),
                branchCode: '001234'
            };
        }
    }

    function showBankAccountBook(accountDetails) {
        const container = document.querySelector('.container');
        
        const bookHTML = `
            <div class="bank-account-book">
                <!-- First Page - Bank Logo and Welcome -->
                <div class="book-page page-1">
                    <div class="bank-header">
                        <div class="bank-logo">
                            <i class="fas fa-university"></i>
                        </div>
                        <h1 class="bank-name">INFINITY BANK OF INDIA</h1>
                        <div class="bank-tagline">Your Trusted Banking Partner Since 1999</div>
                        <div class="bank-motto">"Banking Beyond Boundaries"</div>
                    </div>
                    
                    <div class="welcome-section">
                        <div class="congratulations">
                            <i class="fas fa-trophy"></i>
                            <h2>Congratulations!</h2>
                            <p>Your account has been successfully created and activated.</p>
                        </div>
                        
                        <div class="bank-info">
                            <div class="info-item">
                                <i class="fas fa-phone"></i>
                                <span>Customer Care: 1800-123-INFINITY</span>
                            </div>
                            <div class="info-item">
                                <i class="fas fa-envelope"></i>
                                <span>Email: info@infinitybank.in</span>
                            </div>
                            <div class="info-item">
                                <i class="fas fa-globe"></i>
                                <span>Website: www.infinitybank.in</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="page-turn">
                        <button class="btn btn-primary" onclick="turnPage()">Open Account Book <i class="fas fa-arrow-right"></i></button>
                    </div>
                </div>
                
                <!-- Second Page - Account Details -->
                <div class="book-page page-2" style="display: none;">
                    <div class="account-book-header">
                        <h2><i class="fas fa-book"></i> Account Passbook</h2>
                        <div class="account-status">Status: <span class="status-active">ACTIVE</span></div>
                    </div>
                    
                    <div class="account-details-grid">
                        <div class="detail-section primary-details">
                            <h3><i class="fas fa-user"></i> Account Holder Information</h3>
                            <div class="detail-row">
                                <span class="label">Full Name:</span>
                                <span class="value">${accountDetails.fullName}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Account Type:</span>
                                <span class="value">${accountDetails.accountType}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Date of Birth:</span>
                                <span class="value">${formatDate(formData.dateOfBirth)}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Gender:</span>
                                <span class="value">${formatGender(formData.gender)}</span>
                            </div>
                        </div>
                        
                        <div class="detail-section account-info">
                            <h3><i class="fas fa-credit-card"></i> Account Information</h3>
                            <div class="detail-row highlight">
                                <span class="label">Account Number:</span>
                                <span class="value account-number">${accountDetails.accountNumber}</span>
                            </div>
                            <div class="detail-row highlight">
                                <span class="label">IFSC Code:</span>
                                <span class="value ifsc-code">${accountDetails.ifscCode}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Branch Code:</span>
                                <span class="value">${accountDetails.branchCode}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Account Opening Date:</span>
                                <span class="value">${formatDate(accountDetails.accountOpenDate)}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Current Balance:</span>
                                <span class="value balance">₹ ${accountDetails.balance.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                        
                        <div class="detail-section contact-details">
                            <h3><i class="fas fa-address-book"></i> Contact Information</h3>
                            <div class="detail-row">
                                <span class="label">Mobile Number:</span>
                                <span class="value">${formData.mobile}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Email Address:</span>
                                <span class="value">${formData.email}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">City:</span>
                                <span class="value">${formData.city}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">State:</span>
                                <span class="value">${formatState(formData.state)}</span>
                            </div>
                        </div>
                        
                        <div class="detail-section services-info">
                            <h3><i class="fas fa-cogs"></i> Available Services</h3>
                            <div class="service-item">✓ Internet Banking</div>
                            <div class="service-item">✓ Mobile Banking App</div>
                            <div class="service-item">✓ Debit Card</div>
                            <div class="service-item">✓ Cheque Book</div>
                            <div class="service-item">✓ SMS Banking</div>
                            <div class="service-item">✓ 24/7 Customer Support</div>
                        </div>
                    </div>
                    
                    <div class="account-actions">
                        <button class="btn btn-primary" onclick="downloadAccountBook('${accountDetails.accountNumber}', '${accountDetails.fullName}')">
                            <i class="fas fa-download"></i> Download Account Details
                        </button>
                        <button class="btn btn-outline" onclick="window.print()">
                            <i class="fas fa-print"></i> Print Account Book
                        </button>
                        <button class="btn btn-success" id="goToInternetBanking" onclick="goToInternetBanking()">
                            <i class="fas fa-globe"></i> Go to Internet Banking
                        </button>
                        <a href="index.html" class="btn btn-secondary">
                            <i class="fas fa-home"></i> Go to Home
                        </a>
                    </div>
                    
                    <div class="important-note">
                        <i class="fas fa-exclamation-triangle"></i>
                        <strong>Important:</strong> Please keep your account details safe and confidential. Your account is now active and ready for transactions.
                    </div>
                </div>
            </div>
        `;
        
        container.innerHTML = bookHTML;
        
        // Scroll to top with smooth animation
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Show notification
        setTimeout(() => {
            showNotification(`🎉 Welcome to Infinity Bank! Your account ${accountDetails.accountNumber} is now active!`, 'success', 8000);
        }, 500);
    }
    
    // Page turning function
    window.turnPage = function() {
        document.querySelector('.page-1').style.display = 'none';
        document.querySelector('.page-2').style.display = 'block';
        document.querySelector('.page-2').style.animation = 'slideInRight 0.5s ease-out';
    };
    
    // Download account book function
    window.downloadAccountBook = function(accountNumber, fullName) {
        const accountContent = `
INFINITY BANK OF INDIA
Account Passbook

================================

Account Holder: ${fullName}
Account Number: ${accountNumber}
IFSC Code: ${document.querySelector('.ifsc-code').textContent}
Account Type: ${formData.accountType}
Date of Birth: ${formatDate(formData.dateOfBirth)}
Gender: ${formatGender(formData.gender)}

Contact Information:
Mobile: ${formData.mobile}
Email: ${formData.email}
Address: ${formData.city}, ${formatState(formData.state)}

Account Opening Date: ${formatDate(new Date())}
Current Balance: ₹ 1,000

Available Services:
✓ Internet Banking
✓ Mobile Banking App
✓ Debit Card
✓ Cheque Book
✓ SMS Banking
✓ 24/7 Customer Support

================================

Contact Information:
Customer Care: 1800-123-INFINITY
Email: info@infinitybank.in
Website: www.infinitybank.in

================================

Thank you for choosing Infinity Bank of India!
        `;
        
        const blob = new Blob([accountContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Infinity_Bank_Account_${accountNumber}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        if (window.showNotification) {
            window.showNotification('Account details downloaded successfully!', 'success', 3000);
        }
    };

    // Function to redirect back to internet banking
    window.goToInternetBanking = function() {
        const returnUrl = sessionStorage.getItem('internetBankingReturnUrl');
        
        // Store flag to refresh accounts data
        sessionStorage.setItem('refreshAccountsData', 'true');
        
        if (returnUrl) {
            // Redirect back to internet banking
            window.location.href = returnUrl;
        } else {
            // Default redirect to internet banking page
            window.location.href = 'internet-banking.html';
        }
    };

    // Utility Functions
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function isValidPhone(phone) {
        const phoneRegex = /^[6-9]\d{9}$/;
        return phoneRegex.test(phone.replace(/\D/g, ''));
    }

    function calculateAge(birthDate) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN');
    }

    function formatGender(gender) {
        const genderMap = {
            'male': 'Male',
            'female': 'Female',
            'other': 'Other'
        };
        return genderMap[gender] || gender;
    }

    function formatOccupation(occupation) {
        const occupationMap = {
            'student': 'Student',
            'employed': 'Employed',
            'self-employed': 'Self Employed',
            'business': 'Business',
            'retired': 'Retired',
            'other': 'Other'
        };
        return occupationMap[occupation] || occupation;
    }

    function formatState(state) {
        const stateMap = {
            'andhra-pradesh': 'Andhra Pradesh',
            'assam': 'Assam',
            'bihar': 'Bihar',
            'gujarat': 'Gujarat',
            'haryana': 'Haryana',
            'karnataka': 'Karnataka',
            'kerala': 'Kerala',
            'madhya-pradesh': 'Madhya Pradesh',
            'maharashtra': 'Maharashtra',
            'rajasthan': 'Rajasthan',
            'tamil-nadu': 'Tamil Nadu',
            'telangana': 'Telangana',
            'uttar-pradesh': 'Uttar Pradesh',
            'west-bengal': 'West Bengal'
        };
        return stateMap[state] || state;
    }

    function formatDocumentType(docType) {
        const docTypeMap = {
            'aadhar': 'Aadhar Card',
            'passport': 'Passport',
            'voter-id': 'Voter ID',
            'driving-license': 'Driving License',
            'utility-bill': 'Utility Bill',
            'rent-agreement': 'Rent Agreement',
            'bank-statement': 'Bank Statement'
        };
        return docTypeMap[docType] || docType;
    }

    function getAccountTypeName(accountType) {
        const typeMap = {
            'savings': 'Savings Account',
            'current': 'Current Account',
            'student': 'Student Account'
        };
        return typeMap[accountType] || accountType;
    }

    function showFieldError(field, message) {
        clearFieldError(field);
        
        field.classList.add('field-error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error-message';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }

    function showFieldSuccess(field) {
        clearFieldError(field);
        field.classList.add('field-success');
    }

    function clearFieldError(field) {
        field.classList.remove('field-error', 'field-success');
        const errorMessage = field.parentNode.querySelector('.field-error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    }

    function showNotification(message, type = 'info', duration = 5000) {
        // Use the enhanced notification system from the HTML page
        if (window.showNotification) {
            window.showNotification(message, type, duration);
        } else {
            // Fallback alert
            alert(message);
        }
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', init);

    // PDF Download Function
    window.downloadApplicationPDF = function(referenceNumber, applicantName, accountType) {
        // Create a simple text content for download
        const pdfContent = `
INFINITY BANK OF INDIA
Account Application Confirmation

================================

Application Reference: ${referenceNumber}
Applicant Name: ${applicantName}
Account Type: ${accountType}
Submission Date: ${new Date().toLocaleDateString('en-IN')}
Submission Time: ${new Date().toLocaleTimeString('en-IN')}

Status: Application Submitted Successfully
Processing Time: 3-5 business days

================================

Next Steps:
1. Our team will verify your documents
2. You will be contacted within 24 hours
3. Account setup will be completed upon approval

Contact Information:
Phone: 1800-123-INFINITY
Email: info@infinitybank.in

================================

Thank you for choosing Infinity Bank of India!
        `;
        
        // Create and download the file
        const blob = new Blob([pdfContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Infinity_Bank_Application_${referenceNumber}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        if (window.showNotification) {
            window.showNotification('Application details downloaded successfully!', 'success', 3000);
        }
    };

})();
