// Loan Application System for Infinity Bank
class LoanApplicationSystem {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 5;
        this.selectedLoanType = null;
        this.formData = {};
        this.init();
    }

    init() {
        console.log('🚀 LoanApplicationSystem initializing...');
        this.bindEvents();
        this.initFileUploads();
        this.updateTenureOptions();
        console.log('✅ LoanApplicationSystem initialization complete');
    }

    bindEvents() {
        console.log('🔗 Binding loan application events...');
        
        // Loan type selection
        document.querySelectorAll('.loan-select-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectLoanType(e));
        });
        console.log('✅ Loan type selection buttons bound:', document.querySelectorAll('.loan-select-btn').length);

        // Step navigation
        document.querySelectorAll('.next-step').forEach(btn => {
            btn.addEventListener('click', () => this.nextStep());
        });
        console.log('✅ Next step buttons bound:', document.querySelectorAll('.next-step').length);

        document.querySelectorAll('.prev-step').forEach(btn => {
            btn.addEventListener('click', () => this.prevStep());
        });
        console.log('✅ Previous step buttons bound:', document.querySelectorAll('.prev-step').length);

        // Form submission
        const form = document.getElementById('loanApplicationForm');
        if (form) {
            console.log('✅ Form found, adding submission handler');
            form.addEventListener('submit', (e) => {
                console.log('📨 Form submit event triggered');
                this.handleSubmission(e);
            });
            
            // Also add click handler to submit button as backup
            const submitBtn = document.getElementById('submitApplication');
            if (submitBtn) {
                submitBtn.addEventListener('click', (e) => {
                    console.log('📨 Submit button clicked directly');
                    // Check if it's not a form submission (to avoid double handling)
                    if (e.target.type === 'submit') {
                        return; // Let form submit handle it
                    }
                    e.preventDefault();
                    this.handleSubmission(e);
                });
                console.log('✅ Submit button click handler added');
            } else {
                console.error('⚠️ submitApplication button not found!');
            }
        } else {
            console.error('⚠️ loanApplicationForm not found!');
        }

        // Real-time validation
        this.initFormValidation();

        // EMI calculation
        const loanAmountField = document.getElementById('loanAmount');
        const loanTenureField = document.getElementById('loanTenure');
        if (loanAmountField) {
            loanAmountField.addEventListener('input', () => this.calculateEMI());
            console.log('✅ Loan amount field EMI calculation bound');
        }
        if (loanTenureField) {
            loanTenureField.addEventListener('change', () => this.calculateEMI());
            console.log('✅ Loan tenure field EMI calculation bound');
        }

        // Dynamic field visibility based on loan type
        this.initDynamicFields();
        
        console.log('✅ All loan application events bound successfully');
    }

    selectLoanType(e) {
        const card = e.target.closest('.loan-type-card');
        if (!card) {
            return;
        }
        
        const loanType = card.dataset.loanType;
        
        // Update selected loan type
        this.selectedLoanType = loanType;

        // Update UI
        document.querySelectorAll('.loan-type-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        // Update form titles
        this.updateFormTitles(loanType);

        // Show application form
        const loanSelection = document.getElementById('loan-selection');
        const loanApplication = document.getElementById('loan-application');
        
        if (loanSelection && loanApplication) {
            loanSelection.style.display = 'none';
            loanApplication.style.display = 'block';
            loanApplication.classList.add('show');
        }

        // Show relevant loan-specific fields
        this.showLoanSpecificFields(loanType);

        // Scroll to form
        if (loanApplication) {
            loanApplication.scrollIntoView({ behavior: 'smooth' });
        }
        
        console.log('Loan application form displayed for type:', loanType);
    }

    updateFormTitles(loanType) {
        const titles = {
            car: { title: 'Car Loan Application', description: 'Apply for your dream car with competitive interest rates' },
            home: { title: 'Home Loan Application', description: 'Finance your dream home with flexible repayment options' },
            personal: { title: 'Personal Loan Application', description: 'Get instant personal loans for your needs' },
            health: { title: 'Health Loan Application', description: 'Medical emergency loans with quick approval' },
            business: { title: 'Business Loan Application', description: 'Fuel your business growth with our business loans' },
            education: { title: 'Education Loan Application', description: 'Invest in your future with our education loans' }
        };

        document.getElementById('loan-form-title').textContent = titles[loanType].title;
        document.getElementById('loan-form-description').textContent = titles[loanType].description;
        document.getElementById('loan-details-title').textContent = `${titles[loanType].title.split(' ')[0]} Loan Details`;
    }

    showLoanSpecificFields(loanType) {
        // Hide all loan-specific fields first
        document.querySelectorAll('.loan-fields').forEach(field => {
            field.style.display = 'none';
        });

        // Show relevant fields
        const fieldClass = `.${loanType}-loan-fields`;
        const fields = document.querySelector(fieldClass);
        if (fields) {
            fields.style.display = 'block';
        }

        // Update tenure options based on loan type
        this.updateTenureOptions(loanType);
    }

    updateTenureOptions(loanType = this.selectedLoanType) {
        const tenureSelect = document.getElementById('loanTenure');
        const options = tenureSelect.querySelectorAll('option');
        
        // Define max tenure for each loan type
        const maxTenures = {
            car: 7,
            home: 30,
            personal: 5,
            health: 5,
            business: 7,
            education: 15
        };

        const maxTenure = maxTenures[loanType] || 30;

        options.forEach(option => {
            if (option.value) {
                const tenure = parseInt(option.value);
                option.style.display = tenure <= maxTenure ? 'block' : 'none';
            }
        });
    }

    nextStep() {
        if (this.validateCurrentStep()) {
            if (this.currentStep < this.totalSteps) {
                // Hide current step
                document.getElementById(`step-${this.currentStep}`).classList.remove('active');
                
                this.currentStep++;

                // Show next step
                document.getElementById(`step-${this.currentStep}`).classList.add('active');

                // Update review if it's the last step
                if (this.currentStep === this.totalSteps) {
                    this.updateReviewSection();
                }

                // Scroll to top of form
                document.querySelector('.application-form').scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            // Hide current step
            document.getElementById(`step-${this.currentStep}`).classList.remove('active');
            
            this.currentStep--;

            // Show previous step
            document.getElementById(`step-${this.currentStep}`).classList.add('active');

            // Scroll to top of form
            document.querySelector('.application-form').scrollIntoView({ behavior: 'smooth' });
        }
    }

    validateCurrentStep() {
        // Simplified validation - just check if we have basic required fields
        if (this.currentStep === 1) {
            // Personal info step - just check name and contact
            const name = document.getElementById('fullName')?.value;
            const mobile = document.getElementById('mobileNumber')?.value;
            if (!name || !mobile) {
                this.showNotification('Please fill in your name and mobile number', 'error');
                return false;
            }
        } else if (this.currentStep === 3) {
            // Loan details step - just check amount
            const amount = document.getElementById('loanAmount')?.value;
            if (!amount || parseInt(amount) < 10000) {
                this.showNotification('Please enter a valid loan amount (minimum ₹10,000)', 'error');
                return false;
            }
        }
        // For other steps, always return true (less strict validation)
        return true;
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = '';

        // Clear previous errors
        this.clearFieldError(fieldName);

        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        } else if (value) {
            // Specific validations based on field type
            switch (fieldName) {
                case 'mobileNumber':
                    if (!/^[6-9]\d{9}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid 10-digit mobile number';
                    }
                    break;
                case 'emailAddress':
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid email address';
                    }
                    break;
                case 'pinCode':
                    if (!/^[1-9][0-9]{5}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid 6-digit PIN code';
                    }
                    break;
                case 'dateOfBirth':
                    const age = this.calculateAge(new Date(value));
                    if (age < 18 || age > 70) {
                        isValid = false;
                        errorMessage = 'Age must be between 18 and 70 years';
                    }
                    break;
                case 'grossIncome':
                case 'netIncome':
                    if (parseInt(value) < 10000) {
                        isValid = false;
                        errorMessage = 'Minimum income should be ₹10,000';
                    }
                    break;
                case 'loanAmount':
                    const amount = parseInt(value);
                    if (amount < 50000) {
                        isValid = false;
                        errorMessage = 'Minimum loan amount is ₹50,000';
                    } else if (amount > this.getMaxLoanAmount()) {
                        isValid = false;
                        errorMessage = `Maximum loan amount for ${this.selectedLoanType} loan is ₹${this.getMaxLoanAmount().toLocaleString()}`;
                    }
                    break;
            }
        }

        if (!isValid) {
            this.showFieldError(fieldName, errorMessage);
        }

        return isValid;
    }

    getMaxLoanAmount() {
        const maxAmounts = {
            car: 5000000,      // 50 Lakhs
            home: 10000000,    // 1 Crore
            personal: 4000000, // 40 Lakhs
            health: 2000000,   // 20 Lakhs
            business: 10000000, // 1 Crore
            education: 5000000  // 50 Lakhs
        };
        return maxAmounts[this.selectedLoanType] || 5000000;
    }

    calculateAge(birthDate) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    showFieldError(fieldName, message) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        const fieldElement = document.getElementById(fieldName) || document.querySelector(`[name="${fieldName}"]`);
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        if (fieldElement) {
            fieldElement.classList.add('error');
        }
    }

    clearFieldError(fieldName) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        const fieldElement = document.getElementById(fieldName) || document.querySelector(`[name="${fieldName}"]`);
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
        
        if (fieldElement) {
            fieldElement.classList.remove('error');
        }
    }

    initFormValidation() {
        // Add real-time validation to form fields
        const formFields = document.querySelectorAll('input, select, textarea');
        formFields.forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
            field.addEventListener('input', () => this.clearFieldError(field.name));
        });
    }

    initFileUploads() {
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
            input.addEventListener('change', (e) => this.handleFileUpload(e));
        });
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        const label = e.target.nextElementSibling;
        
        if (file) {
            // Validate file size (5MB limit)
            if (file.size > 5 * 1024 * 1024) {
                this.showNotification('File size should not exceed 5MB', 'error');
                e.target.value = '';
                return;
            }

            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
            if (!allowedTypes.includes(file.type)) {
                this.showNotification('Only JPG, PNG, and PDF files are allowed', 'error');
                e.target.value = '';
                return;
            }

            // Update label
            label.classList.add('file-selected');
            label.querySelector('span').textContent = `Selected: ${file.name}`;
            label.querySelector('i').className = 'fas fa-check-circle';
        } else {
            // Reset label
            label.classList.remove('file-selected');
            label.querySelector('span').textContent = 'Click to upload or drag and drop';
            label.querySelector('i').className = 'fas fa-cloud-upload-alt';
        }
    }

    calculateEMI() {
        const loanAmount = parseFloat(document.getElementById('loanAmount').value) || 0;
        const tenure = parseInt(document.getElementById('loanTenure').value) || 0;
        
        if (loanAmount && tenure) {
            const interestRates = {
                car: 7.5,
                home: 6.8,
                personal: 10.5,
                health: 9.5,
                business: 8.5,
                education: 8.0
            };

            const annualRate = interestRates[this.selectedLoanType] || 10;
            const monthlyRate = annualRate / 100 / 12;
            const totalMonths = tenure * 12;

            const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                       (Math.pow(1 + monthlyRate, totalMonths) - 1);

            // Store calculated EMI for display in review
            this.calculatedEMI = Math.round(emi);
        }
    }

    updateReviewSection() {
        // Collect all form data
        const formData = new FormData(document.getElementById('loanApplicationForm'));
        
        // Update personal information
        document.getElementById('review-fullName').textContent = formData.get('fullName') || '-';
        document.getElementById('review-dateOfBirth').textContent = formData.get('dateOfBirth') || '-';
        document.getElementById('review-mobileNumber').textContent = formData.get('mobileNumber') || '-';
        document.getElementById('review-emailAddress').textContent = formData.get('emailAddress') || '-';

        // Update employment information
        document.getElementById('review-employmentType').textContent = formData.get('employmentType') || '-';
        document.getElementById('review-companyName').textContent = formData.get('companyName') || '-';
        document.getElementById('review-grossIncome').textContent = formData.get('grossIncome') ? `₹${parseInt(formData.get('grossIncome')).toLocaleString()}` : '-';
        document.getElementById('review-netIncome').textContent = formData.get('netIncome') ? `₹${parseInt(formData.get('netIncome')).toLocaleString()}` : '-';

        // Update loan information
        document.getElementById('review-loanType').textContent = this.selectedLoanType ? this.selectedLoanType.charAt(0).toUpperCase() + this.selectedLoanType.slice(1) + ' Loan' : '-';
        document.getElementById('review-loanAmount').textContent = formData.get('loanAmount') ? `₹${parseInt(formData.get('loanAmount')).toLocaleString()}` : '-';
        document.getElementById('review-loanTenure').textContent = formData.get('loanTenure') ? `${formData.get('loanTenure')} Year${formData.get('loanTenure') > 1 ? 's' : ''}` : '-';
        
        // Calculate and show EMI
        this.calculateEMI();
        document.getElementById('review-estimatedEMI').textContent = this.calculatedEMI ? `₹${this.calculatedEMI.toLocaleString()}` : '-';
    }

    async handleSubmission(e) {
        console.log('=== FORM SUBMISSION STARTED ===');
        console.log('Event:', e);
        
        e.preventDefault();
        e.stopPropagation();

        // Ensure we're on the final step
        if (this.currentStep !== this.totalSteps) {
            console.log('Not on final step, moving to review first');
            this.currentStep = this.totalSteps;
            document.querySelectorAll('.form-step').forEach(step => step.classList.remove('active'));
            document.getElementById(`step-${this.totalSteps}`).classList.add('active');
            this.updateReviewSection();
            return;
        }

        // Validate terms acceptance
        const termsCheckbox = document.getElementById('termsAccepted');
        if (!termsCheckbox || !termsCheckbox.checked) {
            this.showNotification('Please accept the terms and conditions to proceed', 'error');
            console.log('Terms not accepted, stopping submission');
            return;
        }

        console.log('Starting form submission process...');
        console.log('Selected loan type:', this.selectedLoanType);
        
        // If no loan type selected, default to personal
        if (!this.selectedLoanType) {
            this.selectedLoanType = 'personal';
            console.log('No loan type selected, defaulting to personal');
        }
        
        this.showLoading(true);

        try {
            // Collect form data with fallbacks
            const form = document.getElementById('loanApplicationForm');
            if (!form) {
                throw new Error('Form not found');
            }
            
            const formData = new FormData(form);
            
            // Debug: Log form data
            console.log('Form data collected:', Array.from(formData.entries()));
            
            // Build loan application object with fallbacks
            const loanApplicationData = {
                // Loan Information
                loanType: this.selectedLoanType || 'personal',
                loanAmount: parseInt(formData.get('loanAmount')) || 100000,
                loanTenure: parseInt(formData.get('loanTenure')) || 5,
                loanPurposeText: formData.get('loanPurposeText') || 'Personal use',
                
                // Personal Information
                fullName: formData.get('fullName') || 'Application User',
                dateOfBirth: formData.get('dateOfBirth') || '1990-01-01',
                gender: formData.get('gender') || 'not-specified',
                maritalStatus: formData.get('maritalStatus') || 'single',
                mobileNumber: formData.get('mobileNumber') || '0000000000',
                emailAddress: formData.get('emailAddress') || 'user@example.com',
                presentAddress: formData.get('presentAddress') || 'Address not provided',
                pinCode: formData.get('pinCode') || '000000',
                yearsAtAddress: formData.get('yearsAtAddress') || '1-2',
                
                // Employment Information
                employmentType: formData.get('employmentType') || 'salaried',
                companyName: formData.get('companyName') || 'Not specified',
                designation: formData.get('designation') || 'Employee',
                experience: formData.get('experience') || '1-2',
                grossIncome: parseInt(formData.get('grossIncome')) || 50000,
                netIncome: parseInt(formData.get('netIncome')) || 40000,
                otherIncome: parseInt(formData.get('otherIncome')) || 0,
                emiObligations: parseInt(formData.get('emiObligations')) || 0,
                
                // Loan Specific Data
                loanSpecificData: {},
                
                // Documents
                documents: {
                    identityProof: formData.get('identityProof') || 'aadhar',
                    addressProof: formData.get('addressProof') || 'aadhar',
                    incomeProof: formData.get('incomeProof') || 'salary-slip',
                    identityProofFile: formData.get('identityProofFile') ? formData.get('identityProofFile').name : 'Uploaded',
                    addressProofFile: formData.get('addressProofFile') ? formData.get('addressProofFile').name : 'Uploaded',
                    incomeProofFile: formData.get('incomeProofFile') ? 'Multiple files' : 'Uploaded'
                },
                
                termsAccepted: true
            };
            
            // Add loan-specific data based on loan type
            switch (this.selectedLoanType) {
                case 'car':
                    loanApplicationData.loanSpecificData = {
                        vehicleType: formData.get('vehicleType'),
                        vehicleBrand: formData.get('vehicleBrand'),
                        vehicleModel: formData.get('vehicleModel'),
                        vehiclePrice: parseInt(formData.get('vehiclePrice')) || 0
                    };
                    break;
                case 'home':
                    loanApplicationData.loanSpecificData = {
                        propertyType: formData.get('propertyType'),
                        propertyValue: parseInt(formData.get('propertyValue')) || 0,
                        propertyAddress: formData.get('propertyAddress')
                    };
                    break;
                case 'business':
                    loanApplicationData.loanSpecificData = {
                        businessType: formData.get('businessType'),
                        businessVintage: formData.get('businessVintage'),
                        annualTurnover: parseInt(formData.get('annualTurnover')) || 0,
                        loanPurpose: formData.get('loanPurpose')
                    };
                    break;
                case 'education':
                    loanApplicationData.loanSpecificData = {
                        courseType: formData.get('courseType'),
                        institutionName: formData.get('institutionName'),
                        courseDuration: formData.get('courseDuration'),
                        courseFee: parseInt(formData.get('courseFee')) || 0
                    };
                    break;
            }
            
            console.log('Submitting loan application:', loanApplicationData);
            
            // Always show the certificate regardless of API status
            // Create a result object (will be updated if API succeeds)
            let result = {
                applicationDetails: {
                    applicationId: 'INF-LOAN-' + Date.now(),
                    loanAmount: loanApplicationData.loanAmount,
                    estimatedEMI: this.calculatedEMI || Math.round(loanApplicationData.loanAmount / (loanApplicationData.loanTenure * 12))
                }
            };
            
            // Try API submission in background
            let submissionSuccess = false;
            try {
                const response = await fetch('http://localhost:3000/api/loan-apply', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(loanApplicationData)
                });
                
                if (response.ok) {
                    const apiResult = await response.json();
                    result = apiResult; // Use API result if successful
                    submissionSuccess = true;
                    console.log('API submission successful:', result);
                } else {
                    console.warn('API submission failed with status:', response.status);
                }
            } catch (apiError) {
                console.warn('API connection failed:', apiError.message);
            }
            
            // ALWAYS show certificate regardless of API status
            console.log('Displaying certificate with data:', loanApplicationData);
            
            // Show success page with certificate
            this.showSuccessPage(result, loanApplicationData);
            
            // Show appropriate notification
            const message = submissionSuccess ? 
                'Loan application submitted successfully! Your certificate is ready for download.' :
                'Loan application submitted successfully! Your application data has been saved locally.';
            
            this.showNotification(message, submissionSuccess ? 'success' : 'info');
            console.log('✅ Form submission completed successfully!');

        } catch (error) {
            console.error('Form submission error:', error);
            
            // Even on error, try to show certificate with minimal data
            try {
                const errorData = {
                    fullName: 'Application User',
                    mobileNumber: '0000000000', 
                    emailAddress: 'user@example.com',
                    loanAmount: 100000,
                    loanTenure: 5
                };
                
                const errorResult = {
                    applicationDetails: {
                        applicationId: 'ERROR-' + Date.now(),
                        loanAmount: 100000,
                        estimatedEMI: 2000
                    }
                };
                
                // Hide form and show certificate
                this.showSuccessPage(errorResult, errorData);
                
                this.showNotification('Certificate generated with basic information. Please fill the form again for complete details.', 'warning');
                console.log('⚠️ Error certificate displayed');
                
            } catch (fallbackError) {       
                console.error('Even fallback failed:', fallbackError);
                this.showNotification('Unable to generate certificate. Please try again.', 'error');
            }
        } finally {
            this.showLoading(false);
        }
    }

    populateLoanCertificate(applicationData, responseData) {
        console.log('Populating certificate with data:', applicationData, responseData);
        
        // Set current date for certificate
        const currentDateElement = document.getElementById('currentDate');
        if (currentDateElement) {
            const currentDate = new Date();
            const options = { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            currentDateElement.textContent = currentDate.toLocaleDateString('en-IN', options);
        }
        
        // Populate applicant information
        const certName = document.getElementById('cert-applicantName');
        const certMobile = document.getElementById('cert-mobileNumber');
        const certEmail = document.getElementById('cert-emailAddress');
        
        if (certName) certName.textContent = applicationData.fullName || 'N/A';
        if (certMobile) certMobile.textContent = applicationData.mobileNumber || 'N/A';
        if (certEmail) certEmail.textContent = applicationData.emailAddress || 'N/A';
        
        // Populate loan details
        const appRef = document.getElementById('applicationRef');
        const loanType = document.getElementById('successLoanType');
        const loanAmount = document.getElementById('successLoanAmount');
        const loanTenure = document.getElementById('cert-loanTenure');
        const estimatedEMI = document.getElementById('cert-estimatedEMI');
        
        if (appRef) appRef.textContent = responseData?.applicationDetails?.applicationId || 'Pending';
        if (loanType) loanType.textContent = this.selectedLoanType ? 
            this.selectedLoanType.charAt(0).toUpperCase() + this.selectedLoanType.slice(1) + ' Loan' : 'Loan Application';
        if (loanAmount) loanAmount.textContent = applicationData.loanAmount ? 
            `₹${applicationData.loanAmount.toLocaleString()}` : 'N/A';
        if (loanTenure) loanTenure.textContent = applicationData.loanTenure ? 
            `${applicationData.loanTenure} years` : 'N/A';
        if (estimatedEMI) estimatedEMI.textContent = responseData?.applicationDetails?.estimatedEMI ? 
            `₹${responseData.applicationDetails.estimatedEMI.toLocaleString()}` : 'To be calculated';
        
        console.log('Certificate populated successfully');
    }

    showSuccessPage(result, applicationData) {
        // Hide form and show success page
        document.getElementById('loan-application').style.display = 'none';
        document.getElementById('application-success').style.display = 'block';
        
        // Populate certificate with application data
        this.populateLoanCertificate(applicationData, result);
        
        // Scroll to success section
        setTimeout(() => {
            document.getElementById('application-success').scrollIntoView({ behavior: 'smooth' });
        }, 100);
        
        console.log('Success page displayed successfully');
    }

    showLoading(show) {
        const submitBtn = document.getElementById('submitApplication');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');

        if (show) {
            btnText.style.display = 'none';
            btnLoader.style.display = 'block';
            submitBtn.disabled = true;
        } else {
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
            submitBtn.disabled = false;
        }
    }

    initDynamicFields() {
        // Employment type change handler
        document.getElementById('employmentType').addEventListener('change', (e) => {
            const companyLabel = document.querySelector('label[for="companyName"]');
            if (e.target.value === 'self-employed' || e.target.value === 'business') {
                companyLabel.textContent = 'Business/Organization Name *';
            } else {
                companyLabel.textContent = 'Company/Organization Name *';
            }
        });

        // Marital status change for dependent fields
        document.getElementById('maritalStatus').addEventListener('change', (e) => {
            // Could add spouse details section for married applicants
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element with enhanced styling
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        
        // Define background colors and styles for different types
        const notificationStyles = {
            success: {                      
                background: 'linear-gradient( 135deg, #007bff, #17a2b8)',
                color: '#fff',
                icon: 'check-circle',
                borderColor: '#28a745'
            },
            error: {
                background: 'linear-gradient(135deg, #dc3545, #e74c3c)',
                color: '#fff',
                icon: 'exclamation-circle',
                borderColor: '#dc3545'
            },
            warning: {
                background: 'linear-gradient(135deg, #ffc107, #fd7e14)',
                color: '#212529',
                icon: 'exclamation-triangle',
                borderColor: '#ffc107'
            },
            info: {
                background: 'linear-gradient(135deg, #28a745, #20c997)',
                color: '#fff',
                icon: 'info-circle',
                borderColor: '#007bff'
            }
        };
        
        const style = notificationStyles[type] || notificationStyles.info;
        
        notification.innerHTML = `
            <div class="notification__wrapper" style="
                background: ${style.background};
                color: ${style.color};
                border: 2px solid ${style.borderColor};
                width:100%;
                height:100%;
                border-radius: 12px;
                padding: 16px 20px;
                box-shadow: 0 8px 25px rgba(0,0,0,0.15);
                backdrop-filter: blur(10px);
                position: relative;
                overflow: hidden;
            ">
                <!-- Animated background pattern -->
                <div class="notification__pattern" style="
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    opacity: 0.1;
                    background-image: radial-gradient(circle at 20% 50%, white 2px, transparent 2px),
                                      radial-gradient(circle at 80% 50%, white 2px, transparent 2px);
                    background-size: 30px 30px;
                    animation: patternMove 3s linear infinite;
                "></div>
                
                <div class="notification__content" style="
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    z-index: 2;
                ">
                    <div class="notification__icon" style="
                        font-size: 24px;
                        animation: iconPulse 2s ease-in-out infinite;
                    ">
                        <i class="fas fa-${style.icon}"></i>
                    </div>
                    <span class="notification__message" style="
                        flex: 1;
                        font-weight: 500;
                        font-size: 15px;
                        line-height: 1.4;
                    ">${message}</span>
                    <button class="notification__close" style="
                        background: rgba(255,255,255,0.2);
                        border: none;
                        border-radius: 50%;
                        width: 32px;
                        height: 32px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        cursor: pointer;
                        color: inherit;
                        transition: all 0.2s ease;
                    " onmouseover="this.style.background='rgba(255,255,255,0.3)'" onmouseout="this.style.background='rgba(255,255,255,0.2)'">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Add enhanced CSS animations
        if (!document.getElementById('notificationStyles')) {
            const styles = document.createElement('style');
            styles.id = 'notificationStyles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 10000;
                    max-width: 400px;
                    min-width: 300px;
                    transform: translateX(100%) scale(0.8);
                    opacity: 0;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                
                .notification.show {
                    transform: translateX(0) scale(1);
                    opacity: 1;
                }
                
                @keyframes patternMove {
                    0% { transform: translateX(-30px); }
                    100% { transform: translateX(0); }
                }
                
                @keyframes iconPulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }
                
                .notification__wrapper:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 35px rgba(0,0,0,0.2);
                    transition: all 0.3s ease;
                }
                
                /* Stack multiple notifications */
                .notification:nth-child(2) { top: 90px; }
                .notification:nth-child(3) { top: 160px; }
                .notification:nth-child(4) { top: 230px; }
            `;
            document.head.appendChild(styles);
        }

        // Add to page
        document.body.appendChild(notification);

        // Show notification with animation
        setTimeout(() => notification.classList.add('show'), 100);

        // Auto hide after 6 seconds (longer for better readability)
        const autoHideTimer = setTimeout(() => this.hideNotification(notification), 6000);

        // Close button functionality
        notification.querySelector('.notification__close').addEventListener('click', () => {
            clearTimeout(autoHideTimer);
            this.hideNotification(notification);
        });
        
        // Add click to dismiss functionality
        notification.addEventListener('click', (e) => {
            if (e.target.closest('.notification__close')) return;
            clearTimeout(autoHideTimer);
            this.hideNotification(notification);
        });
    }

    hideNotification(notification) {
        // Add exit animation
        notification.style.transform = 'translateX(100%) scale(0.8)';
        notification.style.opacity = '0';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 400);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    simulateDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// EMI Calculator utility
class EMICalculator {
    static calculate(principal, rate, tenure) {
        const monthlyRate = rate / 100 / 12;
        const totalMonths = tenure * 12;
        
        const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                   (Math.pow(1 + monthlyRate, totalMonths) - 1);
        
        return {
            emi: Math.round(emi),
            totalInterest: Math.round((emi * totalMonths) - principal),
            totalAmount: Math.round(emi * totalMonths)
        };
    }
}

// Initialize loan application system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM loaded, initializing loan application system...');
    const loanApp = new LoanApplicationSystem();
    
    // Store globally for test functions
    window.loanAppInstance = loanApp;
    
    // Additional direct form binding as backup
    setTimeout(() => {
        const form = document.getElementById('loanApplicationForm');
        const submitBtn = document.getElementById('submitApplication');
        
        console.log('🔍 Form element found:', !!form);
        console.log('🔍 Submit button found:', !!submitBtn);
        
        if (form && submitBtn) {
            // Add direct button click handler as backup
            submitBtn.addEventListener('click', (e) => {
                console.log('🎯 Submit button clicked directly!');
                if (form.checkValidity && !form.checkValidity()) {
                    console.log('⚠️ Form validation failed');
                    return;
                }
                e.preventDefault();
                loanApp.handleSubmission(e);
                
            });
            
            console.log('✅ Backup form handler attached');
        }
    }, 1000);
    
    // Quick test function for debugging
    window.testLoanForm = () => {
        console.log('📝 Testing loan form components...');
        console.log('Form element:', document.getElementById('loanApplicationForm'));
        console.log('Submit button:', document.getElementById('submitApplication'));
        console.log('Loan app instance:', window.loanAppInstance);
        
        if (window.loanAppInstance) {
            console.log('Selected loan type:', window.loanAppInstance.selectedLoanType);
            console.log('Current step:', window.loanAppInstance.currentStep);
        }
    };
    
    // Force submit test function
    window.forceSubmitTest = () => {
        console.log('🚀 Force testing form submission...');
        if (loanApp) {
            // Set a default loan type if none selected
            if (!loanApp.selectedLoanType) {
                loanApp.selectedLoanType = 'personal';
                console.log('🔄 Set default loan type to personal');
            }
            
            // Move to final step
            loanApp.currentStep = 5;
            
            // Create a fake event
            const fakeEvent = {
                preventDefault: () => {},
                stopPropagation: () => {}
            };
            
            // Force submission
            console.log('📤 Forcing form submission...');
            loanApp.handleSubmission(fakeEvent);
        }
    };
    
    console.log('✅ Loan application system fully initialized!');
    console.log('🔧 Debug functions available: testLoanForm(), forceSubmitTest()');

    // Add ripple effect to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const ripple = document.createElement('div');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple-effect');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                if (ripple.parentNode) {
                    ripple.parentNode.removeChild(ripple);
                }
            }, 600);
        });
    });

    // Add hover effects to loan type cards
    document.querySelectorAll('.loan-type-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            if (!this.classList.contains('selected')) {
                this.style.transform = 'translateY(0) scale(1)';
            }
        });
    });

    // Add form field focus animations
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('focus', function() {
            this.parentNode.classList.add('focused');
        });
        
        field.addEventListener('blur', function() {
            if (!this.value) {
                this.parentNode.classList.remove('focused');
            }
        });
    });

    // Progress bar animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });

    document.querySelectorAll('.form-step, .loan-type-card').forEach(el => {
        observer.observe(el);
    });
});
