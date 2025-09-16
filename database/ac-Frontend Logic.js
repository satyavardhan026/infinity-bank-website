// Account Creation Form JavaScript
(function() {
    'use strict';

    let currentStep = 1;
    const totalSteps = 4;
    let formData = {};

    // --- UTILITY FUNCTIONS ---

    // A simple notification function (replace with a more robust library if needed)
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.remove();
        }, 4000);
        // Basic styling for the notification
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 8px;
                color: #fff;
                font-family: sans-serif;
                z-index: 1000;
                opacity: 0;
                transform: translateY(-20px);
                animation: fadeInDown 0.5s forwards;
            }
            .notification.success { background-color: #28a745; }
            .notification.error { background-color: #dc3545; }
            .notification.info { background-color: #17a2b8; }
            @keyframes fadeInDown {
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        `;
        document.head.appendChild(style);
    }


    // --- CORE FORM LOGIC ---

    // Function to move between form steps
    function showStep(stepNumber) {
        document.querySelectorAll('.form-step').forEach(step => step.classList.remove('active'));
        document.querySelector(`.form-step[data-step="${stepNumber}"]`).classList.add('active');
        currentStep = stepNumber;
    }

    // Go to the next step
    function goToNextStep() {
        if (currentStep < totalSteps) {
            showStep(currentStep + 1);
            if (currentStep === totalSteps) { // If it's the review step
                populateReview();
            }
        }
    }

    // Go to the previous step
    function goToPreviousStep() {
        if (currentStep > 1) {
            showStep(currentStep - 1);
        }
    }

    // Validate inputs in the current step
    function validateCurrentStep() {
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const inputs = currentStepElement.querySelectorAll('input[required], select[required]');
        let isValid = true;
        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                input.style.borderColor = 'red'; // Highlight invalid fields
            } else {
                input.style.borderColor = ''; // Reset border color
            }
        });
        if (!isValid) {
            showNotification('Please fill out all required fields.', 'error');
        }
        return isValid;
    }

    // Save data from the current step into our formData object
    function saveCurrentStepData() {
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const inputs = currentStepElement.querySelectorAll('input, select');
        inputs.forEach(input => {
            if (input.name) {
                if (input.type === 'radio') {
                    if (input.checked) {
                        formData[input.name] = input.value;
                    }
                } else if (input.type !== 'file') {
                    formData[input.name] = input.value;
                }
            }
        });
        console.log('Current form data:', formData); // For debugging
    }

    // Populate the review section before submission
    function populateReview() {
        const reviewContainer = document.getElementById('applicationReview');
        reviewContainer.innerHTML = `
            <h4>Personal Information</h4>
            <p><strong>Name:</strong> ${formData.firstName || ''} ${formData.lastName || ''}</p>
            <p><strong>Date of Birth:</strong> ${formData.dateOfBirth || ''}</p>
            <p><strong>Gender:</strong> ${formData.gender || ''}</p>
            <hr>
            <h4>Contact Information</h4>
            <p><strong>Mobile:</strong> ${formData.mobile || ''}</p>
            <p><strong>Email:</strong> ${formData.email || ''}</p>
            <p><strong>Location:</strong> ${formData.city || ''}, ${formData.state || ''}</p>
            <hr>
            <h4>Documents</h4>
            <p><strong>Address Proof Type:</strong> ${formData.addressProof || 'Not selected'}</p>
        `;
    }

    // --- EVENT LISTENERS SETUP ---

    // Account Type Selection
    function setupAccountTypeSelection() {
        const selectButtons = document.querySelectorAll('.select-account-btn');
        const accountCards = document.querySelectorAll('.account-type-card');

        selectButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                const card = button.closest('.account-type-card');
                const accountType = card.getAttribute('data-account-type');

                accountCards.forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');

                document.getElementById('selectedAccountType').value = accountType;
                formData['accountType'] = accountType; // Save to our data object

                document.getElementById('applicationForm').style.display = 'block';
                document.getElementById('applicationForm').scrollIntoView({ behavior: 'smooth' });

                showNotification(`${card.querySelector('h3').textContent} selected!`, 'success');
            });
        });
    }

    // Step Navigation (Next/Previous buttons)
    function setupStepNavigation() {
        document.querySelectorAll('.next-step').forEach(button => {
            button.addEventListener('click', () => {
                if (validateCurrentStep()) {
                    saveCurrentStepData();
                    goToNextStep();
                }
            });
        });

        document.querySelectorAll('.prev-step').forEach(button => {
            button.addEventListener('click', goToPreviousStep);
        });
    }

    // File Upload Handling
    function setupFileUploads() {
        document.querySelectorAll('input[type="file"]').forEach(input => {
            input.addEventListener('change', function() {
                const label = document.querySelector(`label[for="${this.id}"] span`);
                if (this.files.length > 0) {
                    label.textContent = this.files[0].name;
                }
            });
        });
    }

    // *** THIS IS THE NEW PART FOR BACKEND CONNECTION ***
    // Form Submission
    function setupFormSubmission() {
        const form = document.getElementById('accountApplicationForm');
        form.addEventListener('submit', async function(e) {
            e.preventDefault(); // Prevent the default form submission
            saveCurrentStepData(); // Save the last step's data

            console.log('Submitting the following data:', formData);
            showNotification('Submitting your application...', 'info');

            try {
                // Use fetch to send a POST request to the server
                const response = await fetch('http://localhost:3000/api/apply', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData), // Convert the JS object to a JSON string
                });

                const result = await response.json();

                if (response.ok) {
                    // Handle a successful submission
                    showNotification(result.message, 'success');
                    form.reset(); // Clear the form
                    document.querySelectorAll('.account-type-card').forEach(c => c.classList.remove('selected'));
                    showStep(1); // Go back to the first step
                    document.getElementById('applicationForm').style.display = 'none';

                } else {
                    // Handle errors from the server
                    showNotification(`Error: ${result.message}`, 'error');
                }
            } catch (error) {
                // Handle network errors (e.g., server is not running)
                console.error('Submission failed:', error);
                showNotification('Could not connect to the server. Please try again later.', 'error');
            }
        });
    }


    // --- INITIALIZATION ---

    // Wait for the DOM to be fully loaded before running the script
    document.addEventListener('DOMContentLoaded', function() {
        setupAccountTypeSelection();
        setupStepNavigation();
        setupFileUploads();
        setupFormSubmission(); // This function now connects to the backend
    });

})();
