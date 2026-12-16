import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
    en: {
        translation: {
            "uiFixes": {
                "breadcrumbMore": "More",
                "breadcrumbAria": "Breadcrumb",
                "carouselPrevious": "Previous slide",
                "carouselNext": "Next slide",
                "close": "Close",
                "paginationAria": "Pagination",
                "paginationPrevious": "Previous",
                "paginationNext": "Next",
                "paginationPrevAria": "Go to previous page",
                "paginationNextAria": "Go to next page",
                "paginationMore": "More pages",
                "sidebarToggle": "Toggle sidebar",
    "sortBy": "Sort by",
                "perMonth": "per month",
                "bedroomsShort": "beds",
                "bathroomsShort": "baths",
    "sortNewest": "Newest first",
    "sortLow": "Lowest price",
    "sortHigh": "Highest price",
    "priceRange": "Price range",
    "propertyLoadFailed": "Unable to load properties. Please try again.",
    "propertyStatusSaved": "Property status updated.",
    "propertyStatusFailed": "Unable to update property status.",
    "propertyDeleted": "Property deleted successfully.",
    "gallery": "Photo gallery",
    "rolePending": "Pending approval",
    "roleUser": "Approved user",
    "roleInvestor": "Investor",
    "roleAgent": "Agent",
    "roleAdmin": "Administrator",
    "sendReset": "Send password reset email",
    "propertyFilterSearch": "Search properties...",
    "propertyFilterStatus": "Status",
    "propertyFilterAllStatuses": "All statuses",
    "propertyFilterType": "Property type",
    "propertyFilterAllTypes": "All property types",
    "typeSingleFamily": "Single-family home",
    "typeMultiFamily": "Multifamily property",
    "typeCondo": "Condominium",
    "typeTownhouse": "Townhouse",
    "notFound": "Page not found",
    "returnHome": "Return to the home page",
    "portalSettings": "Portal settings",
    "emailExample": "name@example.com",
    "nameExample": "Jane Smith",
    "passwordMin": "At least 6 characters",
    "formHoldingCost": "Closing and holding costs",
    "formOperatingMonthly": "Monthly expenses",
    "adminSetupTitle": "Administrator setup",
    "adminRegistrationTitle": "Administrator registration",
    "adminSetupDescription": "Create the system's primary administrator account.",
    "adminRegistrationDescription": "Create an administrator account to manage the system.",
    "adminCreatedRedirect": "Administrator account created. Redirecting to sign in...",
    "adminCreated": "Administrator account created. You can now sign in.",
    "adminWarning": "This page is only for initial setup. Only the primary administrator can create other administrator accounts.",
    "adminNote": "This account has administrator privileges and can access all system functions.",
    "adminCreateButton": "Create administrator account",
    "adminBack": "Back to sign in",
    "adminCreating": "Creating account...",
    "warning": "Warning:",
    "note": "Note:",
    "authDescription": "Sign in or create an account to access the property platform.",
    "authPropertyManager": "Property management",
    "pmMaterialsShort": "Materials",
    "pmType": "Type",
    "budgetPctDone": "% Complete",
    "budgetUsed": "Spent",
    "budgetPctMaterials": "% Materials",
    "budgetSummary": "PM vs. Deal: {{estimated}}% estimated · Spending vs. Deal: {{spent}}%"
},
            "nav": {
                "dashboard": "Dashboard",
                "properties": "Inventory",
                "calculator": "Calculator",
                "deals": "Deals",
                "projectManager": "Project Manager",
                "financing": "Request Financing",
                "navigation": "Main navigation",
                "modules": "Modules",
                "openMenu": "Open menu",
                "closeMenu": "Close menu",
                "shortDashboard": "Dashboard",
                "shortProjects": "Projects",
                "shortFinancing": "Financing",
                "admin": "Admin",
                "role": "Role",
                "signOut": "Sign Out"
            },
            "authErrors": {
                "generic": "We could not complete your request. Please try again.",
                "invalidCredentials": "Incorrect email address or password.",
                "emailNotConfirmed": "Confirm your email address before signing in.",
                "rateLimited": "Too many attempts. Please try again later.",
                "notFound": "User not found.",
                "profileError": "We could not verify your user profile.",
                "pending": "Your access is being verified. If you already paid with Zelle, send your receipt on WhatsApp to +1 (954) 907-0540. We will email you as soon as your access is active.",
                "signupError": "We could not complete registration."
            },
            "roles": { "admin": "Administrator", "usuario": "Investor", "investor": "Investor" },
            "dealsPage": {
                "title": "My Investments", "subtitle": "Investment analyses saved in this browser",
                "new": "New Analysis", "list": "Saved Investments",
                "empty": "No investments have been saved. Create an analysis and save it.",
                "project": "Project", "address": "Address", "investment": "Investment", "profit": "Profit",
                "status": "Status", "actions": "Actions",
                "positive": "Viable", "negative": "Not Viable",
                "deleteConfirm": "Delete this investment analysis?",
                "deleted": "Investment analysis deleted.",
                "manage": "Manage Project", "edit": "Edit Analysis", "delete": "Delete Analysis"
            },
            "pmHub": {
                "title": "Project Management", "subtitle": "Choose an investment to manage its budget, tasks, and schedule.",
                "emptyBefore": "There are no saved investments. Create one using the",
                "calculator": "calculator", "emptyMiddle": "or open your", "deals": "investment list",
                "budget": "Renovation Budget", "open": "Open Project"
            },
            "financing": {
                "title": "Request Financing", "subtitle": "Submit a financing request for your real estate investment.",
                "type": "Financing Type", "hard_money": "Hard Money Loan", "dscr": "DSCR Loan",
                "name": "Full Name", "email": "Email Address", "phone": "Phone Number",
                "propertyAddress": "Property Address", "city": "City", "state": "State", "zip": "ZIP Code",
                "amount": "Requested Loan Amount (USD)", "purchasePrice": "Purchase Price (USD)",
                "rehabBudget": "Renovation Budget (USD)", "arv": "After Repair Value (USD)",
                "estimatedValue": "Estimated Property Value (USD)", "notes": "Additional Information",
                "submit": "Submit Request", "sending": "Submitting...", "success": "Your financing request has been received.",
                "error": "We could not submit your request. Please try again.", "required": "Complete all required fields.",
                "invalidAmount": "Enter a valid loan amount greater than zero.",
                "privacy": "Your request is visible only to you and authorized administrators.",
                "inventoryProperty": "Select from inventory",
                "manualProperty": "Enter a new address",
                "searchProperty": "Search by address or city",
                "chooseProperty": "Choose a property",
                "inventoryUnavailable": "The property inventory could not be loaded. You can enter the address manually.",
                "autoFillHint": "Selecting a property fills in available information. You can edit the fields below.",
                "propertyDetails": "Property information",
                "applicantDetails": "Applicant information",
                "financialDetails": "Financing details",
                "residentialAddress": "Applicant residential address",
                "housingStatus": "Do you own or rent your home?",
                "owner": "Homeowner",
                "renter": "Renter",
                "creditScore": "Estimated credit score (300–850)",
                "experience": "Real estate investment experience",
                "flipsCompleted": "How many investment properties have you completed?",
                "flipsZero": "0 properties",
                "flipsOneFive": "1–5 properties",
                "flipsMoreFive": "More than 5 properties",
                "downPayment": "Available down payment (USD)",
                "invalidDetails": "Review the purchase price, down payment and credit score."
            },
            "dashboard": {
                "title": "My Investment Portfolio",
                "subtitle": "Track your real estate opportunities",
                "welcome": "Welcome back, {{name}}",
                "recentProperties": "Recent Properties",
                "loading": "Loading...",
                "noProperties": "No properties found",
                "interested": "Interested",
                "interest": "I'm Interested",
                "interestSuccess": "Interest registered successfully!",
                "interestRemoved": "Interest removed successfully.",
                "adminNoInterest": "Admins cannot show interest in properties",
                "alreadyInterested": "You already showed interest in this property",
                "errorAddInterest": "Error showing interest: ",
                "errorRemoveInterest": "Error removing interest: ",
                "interestedInProperty": "Interested in property",
                "errorGenericInterest": "An error occurred while processing your interest",
                "stats": {
                    "totalProperties": "Total Properties",
                    "available": "Available",
                    "onSale": "Not Available",
                    "sold": "Sold",
                    "portfolioValue": "Portfolio Value",
                    "totalArv": "Total ARV",
                    "avgRoi": "Avg. ROI",
                    "active": "Active Properties",
                    "interested": "Interested",
                    "roi": "Avg. Target ROI"
                }
            },
            "properties": {
                "title": "Global 360",
                "subtitle": "Browse and manage the available real estate opportunities",
                "list": {
                    "title": "Available Inventory",
                    "total": "Total: {{count}} properties",
                    "loading": "Loading properties...",
                    "noProperties": "No properties matching your criteria",
                    "arv": "ARV",
                    "rent": "Rent",
                    "gallery": "Photo Gallery",
                    "filters": {
                        "title": "Filters",
                        "searchPlaceholder": "Search by address, city...",
                        "status": "Filter by status",
                        "all": "All Properties",
                        "available": "Available",
                        "onSale": "Not Available",
                        "sold": "Sold"
                    },
                    "status": {
                        "available": "Available",
                        "onSale": "Not Available",
                        "sold": "Sold"
                    },
                    "beds": "Beds",
                    "bed": "Bed",
                    "baths": "Baths",
                    "bath": "Bath",
                    "sqft": "Sqft",
                    "labels": {
                        "rent": "Monthly Rent"
                    },
                    "actions": {
                        "view": "View Details",
                        "interest": "I'm Interested",
                        "removeInterest": "Remove Interest",
                        "share": "Share PDF",
                        "sharing": "Generating...",
                        "pdfGenerating": "Generating PDF report...",
                        "shareSuccess": "PDF shared successfully",
                        "shareError": "Error sharing PDF: "
                    },
                    "messages": {
                        "interestAdded": "Interest registered! We will contact you soon.",
                        "interestRemoved": "Interest removed successfully."
                    },
                    "delete": {
                        "title": "Delete Property",
                        "description": "Are you sure you want to delete \"{{title}}\"? This action cannot be undone.",
                        "cancel": "Cancel",
                        "confirm": "Delete"
                    }
                },
                "interests": {
                    "title": "Inquiries"
                }
            },
            "admin": {
                "title": "Admin Dashboard",
                "subtitle": "Manage users and properties of the system",
                "roleBadge": "Admin: {{email}}",
                "tabs": {
                    "overview": "Overview",
                    "users": "Users Management",
                    "properties": "Inventory",
                    "interests": "Interests"
                },
                "stats": {
                    "totalUsers": "Total Users",
                    "subtitleUsers": "Registered in the platform",
                    "activeUsers": "Active Users",
                    "subtitleActiveUsers": "Approved and active",
                    "subtitleProperties": "Current inventory",
                    "subtitleInterests": "Pending interests"
                },
                "actions": {
                    "title": "Quick Actions",
                    "subtitle": "Common administrative tasks",
                    "viewUsers": "Manage Users",
                    "manageProperties": "Manage Inventory",
                    "systemSettings": "System Settings"
                },
                "activity": {
                    "title": "Recent Activity",
                    "subtitle": "Latest platform events",
                    "loading": "Loading activity...",
                    "empty": "No recent activity",
                    "newUser": "New user: {{name}}",
                    "propertyCreated": "Property created: {{title}}",
                    "interestCreated": "{{name}} interested in {{title}}"
                },
                "interests": {
                    "title": "All Property Interests",
                    "loading": "Loading all interests...",
                    "registeredOn": "Interest registered: {{date}}",
                    "empty": {
                        "title": "No interests registered",
                        "description": "No one has shown interest in the properties yet."
                    },
                    "status": {
                        "pending": "Pending",
                        "contacted": "Contacted",
                        "rejected": "Rejected"
                    },
                    "actions": {
                        "contact": "Contact",
                        "reject": "Reject",
                        "markPending": "Mark as pending",
                        "reconsider": "Reconsider"
                    },
                    "messages": {
                        "loadingError": "Error loading all interests",
                        "updateError": "Error updating status",
                        "updateSuccess": "Status updated successfully"
                    }
                },
                "properties": {
                    "title": "Inventory Management",
                    "subtitle": "Create, edit and delete properties in the catalog",
                    "add": "Add Property",
                    "addTitle": "Add New Property",
                    "editTitle": "Edit Property",
                    "form": {
                        "titleEdit": "Edit Property",
                        "titleNew": "Add New Property",
                        "description": "Complete the details below to manage the property information.",
                        "tabs": {
                            "basic": "Basic Information",
                            "financial": "Financial Information",
                            "media": "Images"
                        },
                        "sections": {
                            "manualInputs": "Manual Inputs",
                            "automatedResults": "Automated Financial Results",
                            "fixAndFlip": "Fix & Flip Calculations",
                            "rent": "Rental Calculations"
                        },
                        "fields": {
                            "title": "Title",
                            "titlePlaceholder": "Ex: 3 bedroom house downtown",
                            "type": "Property Type",
                            "typePlaceholder": "Ex: House, Apartment, Land",
                            "address": "Address",
                            "addressPlaceholder": "123 Main St",
                            "city": "City",
                            "state": "State",
                            "zipCode": "Zip Code",
                            "bedrooms": "Bedrooms",
                            "bathrooms": "Bathrooms",
                            "sqft": "Square Feet",
                            "yearBuilt": "Year Built",
                            "description": "Description",
                            "descriptionPlaceholder": "Describe the property...",
                            "status": "Status",
                            "price": "Price ($)",
                            "arv": "After Repair Value (ARV) ($)",
                            "roi": "ROI (%)",
                            "rehab": "Repair Cost ($)",
                            "rent": "Monthly Rent ($)",
                            "otherCosts": "Other Costs (Closing + Holding) ($)",
                            "operatingExpenses": "Monthly Operating Expenses ($)",
                            "totalInvestment": "Total Investment",
                            "netProfit": "Net Profit",
                            "annualIncome": "Annual Income",
                            "annualNoi": "Annual NOI",
                            "capRate": "Cap Rate (%)",
                            "images": "Property Images",
                            "imagesHint": "You can upload multiple images. The first one will be the primary.",
                            "primary": "Primary"
                        },
                        "actions": {
                            "save": "Save Property",
                            "saving": "Saving...",
                            "update": "Update Property",
                            "create": "Create Property",
                            "uploadDesktop": "Upload from Desktop",
                            "uploadDropbox": "Upload from Dropbox"
                        }
                    }
                },
                "users": {
                    "title": "Users Management",
                    "subtitle": "Manage registered users and their permissions",
                    "update": "Update",
                    "loading": "Loading users...",
                    "registeredTitle": "Registered Users",
                    "total": "Total: {{count}} users",
                    "table": {
                        "user": "User",
                        "email": "Email",
                        "role": "Role",
                        "status": "Status",
                        "emailConfirmed": "Email Confirmed",
                        "lastLogin": "Last Login",
                        "actions": "Actions"
                    },
                    "status": {
                        "approved": "Approved",
                        "pending": "Pending",
                        "never": "Never",
                        "noName": "No name"
                    },
                    "actions": {
                        "confirmEmail": "Confirm Email",
                        "quickApprove": "Quick Approve",
                        "changeRole": "Change Role",
                        "generateCode": "Generate Code",
                        "delete": "Delete"
                    },
                    "dialogs": {
                        "role": {
                            "title": "Manage User",
                            "description": "Manage the role and approval of {{name}}",
                            "label": "New Role",
                            "approve": "Approve",
                            "reject": "Reject",
                            "update": "Update Role"
                        },
                        "code": {
                            "title": "Generate Admin Code",
                            "description": "Generate a code so that {{name}} can register as an administrator",
                            "generatedLabel": "Generated code:",
                            "copyHint": "Copy this code and share it with the user",
                            "generate": "Generate Code",
                            "close": "Close"
                        }
                    },
                    "messages": {
                        "roleUpdated": "Role of {{name}} updated to {{role}}",
                        "approved": "User {{name}} approved successfully",
                        "approvedWithEmail": "User {{name}} approved successfully. Email confirmed: {{status}}",
                        "rejected": "User {{name}} rejected",
                        "emailConfirmed": "Email confirmed successfully",
                        "codeGenerated": "Code generated for {{name}}: {{code}}",
                        "deleteConfirm": "Are you sure you want to delete this user? This action cannot be undone.",
                        "deleted": "User deleted successfully",
                        "partial": "Partially",
                        "yes": "Yes",
                        "sendReset": "Send Reset Email",
                        "resetSent": "Password reset email sent to {{email}}"
                    }
                }
            },
            "common": {
                "language": "Language",
                "loading": "Loading...",
                "cancel": "Cancel",
                "confirm": "Confirm"
            },
            "login": {
                "heroTitle1": "Turn properties",
                "heroTitle2": "into great opportunities.",
                "heroSubtitle": "Tools and resources to learn, analyze and manage Fix & Flip projects at your own pace.",
                "welcomeTitle": "Welcome to Global 360",
                "welcomeSubtitle": "Access your tools.",
                "createTitle": "Create your Global 360 account",
                "createSubtitle": "Immediate access. Choose your preferred language.",
                "remember": "Remember me",
                "or": "or",
                "haveAccount": "Already have an account?",
                "goSignIn": "Sign in",
                "languageLabel": "Preferred language",
                "languageRequired": "Please choose your preferred language",
                "languageEs": "Español",
                "languageEn": "English",
                "before": "BEFORE",
                "after": "AFTER",
                "featureInventory": "Inventory",
                "featureCalculator": "Calculator",
                "featurePM": "Project Management",
                "signUpReady": "Your account is ready. Welcome to Global 360!",
                "showPassword": "Show password",
                "hidePassword": "Hide password",
                "title": "Property Inventory",
                "subtitle": "Access the premium off market deals",
                "signIn": "Sign In",
                "signUp": "Create Account",
                "email": "Email Address",
                "password": "Password",
                "forgotPassword": "Forgot your password?",
                "signingIn": "Signing in...",
                "fullName": "Full Name",
                "creating": "Creating account...",
                "createAccount": "Sign Up",
                "loginFailed": "Login failed: ",
                "loginSuccess": "Login successful",
                "signUpFailed": "Sign up failed: ",
                "signUpSuccess": "Check your email to confirm your account",
                "backToLogin": "Back to login",
                "phone": "Phone number",
                "phonePlaceholder": "e.g. 555 123 4567",
                "phoneInvalid": "Please enter a valid phone number"
            },
            "resetPassword": {
                "title": "Reset Password",
                "description": "Enter your email to receive a password reset link",
                "emailLabel": "Email Address",
                "sending": "Sending link...",
                "sendButton": "Send Reset Link",
                "error": "Error: ",
                "success": "Reset link sent! Check your inbox",
                "newPasswordTitle": "Create New Password",
                "newPasswordDescription": "Enter your new password below",
                "passwordLabel": "New Password",
                "confirmPasswordLabel": "Confirm New Password",
                "updating": "Updating...",
                "updateButton": "Update Password",
                "checkingLink": "Verifying your link...",
                "linkInvalidTitle": "This link has expired or was already used",
                "linkInvalidDescription": "For your security, password links are valid for 1 hour and can only be used once. Request a new link and use the most recent email.",
                "requestNewLink": "Request a new link",
                "sentTitle": "Check your email",
                "sentDescription": "We sent a link to {{email}} to reset your password. It expires in 1 hour. If you don't see it, check your spam folder.",
                "noAccountTitle": "We couldn't find an account with this email",
                "noAccountText": "{{email}} is not registered in Global 360. Check that it is spelled correctly, or choose your package to get access.",
                "noAccountCta": "See the packages",
                "tooSoon": "Please wait a minute before requesting another link.",
                "resend": "Resend link",
                "passwordMismatch": "Passwords do not match",
                "passwordMinLength": "Password must be at least 6 characters",
                "updateError": "Update failed: ",
                "updateSuccess": "Password updated successfully"
            }
        }
    },
    es: {
        translation: {
            "uiFixes": {
                "breadcrumbMore": "Más opciones",
                "breadcrumbAria": "Ruta de navegación",
                "carouselPrevious": "Diapositiva anterior",
                "carouselNext": "Diapositiva siguiente",
                "close": "Cerrar",
                "paginationAria": "Paginación",
                "paginationPrevious": "Anterior",
                "paginationNext": "Siguiente",
                "paginationPrevAria": "Ir a la página anterior",
                "paginationNextAria": "Ir a la página siguiente",
                "paginationMore": "Más páginas",
                "sidebarToggle": "Mostrar u ocultar el menú lateral",
    "sortBy": "Ordenar por",
                "perMonth": "al mes",
                "bedroomsShort": "hab.",
                "bathroomsShort": "baños",
    "sortNewest": "Más recientes primero",
    "sortLow": "Precio más bajo",
    "sortHigh": "Precio más alto",
    "priceRange": "Rango de precios",
    "propertyLoadFailed": "No se pudieron cargar las propiedades. Inténtalo nuevamente.",
    "propertyStatusSaved": "Estado de la propiedad actualizado.",
    "propertyStatusFailed": "No se pudo actualizar el estado de la propiedad.",
    "propertyDeleted": "Propiedad eliminada correctamente.",
    "gallery": "Galería de fotos",
    "rolePending": "Pendiente de aprobación",
    "roleUser": "Usuario aprobado",
    "roleInvestor": "Inversionista",
    "roleAgent": "Agente",
    "roleAdmin": "Administrador",
    "sendReset": "Enviar correo para restablecer la contraseña",
    "propertyFilterSearch": "Buscar propiedades...",
    "propertyFilterStatus": "Estado",
    "propertyFilterAllStatuses": "Todos los estados",
    "propertyFilterType": "Tipo de propiedad",
    "propertyFilterAllTypes": "Todos los tipos de propiedad",
    "typeSingleFamily": "Casa unifamiliar",
    "typeMultiFamily": "Propiedad multifamiliar",
    "typeCondo": "Condominio",
    "typeTownhouse": "Casa adosada",
    "notFound": "Página no encontrada",
    "returnHome": "Volver a la página principal",
    "portalSettings": "Configuración del portal",
    "emailExample": "nombre@ejemplo.com",
    "nameExample": "María García",
    "passwordMin": "Mínimo 6 caracteres",
    "formHoldingCost": "Costos de cierre y mantenimiento",
    "formOperatingMonthly": "Gastos mensuales",
    "adminSetupTitle": "Configuración del administrador",
    "adminRegistrationTitle": "Registro de administrador",
    "adminSetupDescription": "Crea la cuenta de administrador principal del sistema.",
    "adminRegistrationDescription": "Crea una cuenta de administrador para gestionar el sistema.",
    "adminCreatedRedirect": "Cuenta de administrador creada. Redirigiendo al inicio de sesión...",
    "adminCreated": "Cuenta de administrador creada. Ya puedes iniciar sesión.",
    "adminWarning": "Esta página es solo para la configuración inicial. Únicamente el administrador principal puede crear otras cuentas de administrador.",
    "adminNote": "Esta cuenta tendrá permisos de administrador y acceso a todas las funciones del sistema.",
    "adminCreateButton": "Crear cuenta de administrador",
    "adminBack": "Volver al inicio de sesión",
    "adminCreating": "Creando cuenta...",
    "warning": "Advertencia:",
    "note": "Nota:",
    "authDescription": "Inicia sesión o crea una cuenta para acceder a la plataforma de propiedades.",
    "authPropertyManager": "Gestión de propiedades",
    "pmMaterialsShort": "Materiales",
    "pmType": "Tipo",
    "budgetPctDone": "% Completado",
    "budgetUsed": "Gastado",
    "budgetPctMaterials": "% Materiales",
    "budgetSummary": "Presupuesto del proyecto frente a la operación: {{estimated}}% estimado · Gastos frente a la operación: {{spent}}%"
},
            "nav": {
                "dashboard": "Panel de control",
                "properties": "Inventario",
                "calculator": "Calculadora",
                "deals": "Operaciones",
                "projectManager": "Gestión de proyectos",
                "financing": "Solicitar financiamiento",
                "navigation": "Navegación principal",
                "modules": "Módulos",
                "openMenu": "Abrir menú",
                "closeMenu": "Cerrar menú",
                "shortDashboard": "Panel",
                "shortProjects": "Proyectos",
                "shortFinancing": "Financiamiento",
                "admin": "Administración",
                "role": "Rol",
                "signOut": "Cerrar Sesión"
            },
            "authErrors": {
                "generic": "No pudimos completar tu solicitud. Inténtalo nuevamente.",
                "invalidCredentials": "El correo electrónico o la contraseña son incorrectos.",
                "emailNotConfirmed": "Confirma tu correo electrónico antes de ingresar.",
                "rateLimited": "Demasiados intentos. Inténtalo más tarde.",
                "notFound": "No se encontró el usuario.",
                "profileError": "No pudimos verificar tu perfil de usuario.",
                "pending": "Tu acceso está en verificación. Si ya pagaste por Zelle, envía tu comprobante por WhatsApp al +1 (954) 907-0540. Te avisaremos por correo en cuanto tu acceso esté activo.",
                "signupError": "No pudimos completar el registro."
            },
            "roles": { "admin": "Administrador", "usuario": "Inversionista", "investor": "Inversionista" },
            "dealsPage": {
                "title": "Mis inversiones", "subtitle": "Análisis de inversión guardados en este navegador",
                "new": "Nuevo análisis", "list": "Inversiones guardadas",
                "empty": "No hay inversiones guardadas. Crea un análisis y guárdalo.",
                "project": "Proyecto", "address": "Dirección", "investment": "Inversión", "profit": "Ganancia",
                "status": "Estado", "actions": "Acciones",
                "positive": "Viable", "negative": "No viable",
                "deleteConfirm": "¿Eliminar este análisis de inversión?",
                "deleted": "Análisis de inversión eliminado.",
                "manage": "Gestionar proyecto", "edit": "Editar análisis", "delete": "Eliminar análisis"
            },
            "pmHub": {
                "title": "Gestión de proyectos", "subtitle": "Selecciona una inversión para administrar su presupuesto, tareas y cronograma.",
                "emptyBefore": "No hay inversiones guardadas. Crea una desde la",
                "calculator": "calculadora", "emptyMiddle": "o consulta tu", "deals": "lista de inversiones",
                "budget": "Presupuesto de remodelación", "open": "Abrir proyecto"
            },
            "financing": {
                "title": "Solicitar financiamiento", "subtitle": "Envía una solicitud de financiamiento para tu inversión inmobiliaria.",
                "type": "Tipo de financiamiento", "hard_money": "Préstamo para inversión y remodelación", "dscr": "Préstamo DSCR",
                "name": "Nombre completo", "email": "Correo electrónico", "phone": "Número de teléfono",
                "propertyAddress": "Dirección de la propiedad", "city": "Ciudad", "state": "Estado", "zip": "Código postal",
                "amount": "Monto solicitado (USD)", "purchasePrice": "Precio de compra (USD)",
                "rehabBudget": "Presupuesto de remodelación (USD)", "arv": "Valor después de remodelar (USD)",
                "estimatedValue": "Valor estimado de la propiedad (USD)", "notes": "Información adicional",
                "submit": "Enviar solicitud", "sending": "Enviando...", "success": "Hemos recibido tu solicitud de financiamiento.",
                "error": "No pudimos enviar tu solicitud. Inténtalo nuevamente.", "required": "Completa todos los campos obligatorios.",
                "invalidAmount": "Ingresa un monto solicitado válido y mayor que cero.",
                "privacy": "Solo tú y los administradores autorizados pueden consultar tu solicitud.",
                "inventoryProperty": "Seleccionar del inventario",
                "manualProperty": "Ingresar una dirección nueva",
                "searchProperty": "Buscar por dirección o ciudad",
                "chooseProperty": "Selecciona una propiedad",
                "inventoryUnavailable": "No se pudo cargar el inventario de propiedades. Puedes ingresar la dirección manualmente.",
                "autoFillHint": "Al seleccionar una propiedad, se completarán los datos disponibles. Puedes modificarlos abajo.",
                "propertyDetails": "Información de la propiedad",
                "applicantDetails": "Datos del solicitante",
                "financialDetails": "Datos del financiamiento",
                "residentialAddress": "Dirección de residencia del solicitante",
                "housingStatus": "¿Eres propietario o rentas tu vivienda?",
                "owner": "Propietario",
                "renter": "Inquilino",
                "creditScore": "Puntaje de crédito estimado (300–850)",
                "experience": "Experiencia en inversiones inmobiliarias",
                "flipsCompleted": "¿Cuántas propiedades de inversión has completado?",
                "flipsZero": "0 propiedades",
                "flipsOneFive": "1 a 5 propiedades",
                "flipsMoreFive": "Más de 5 propiedades",
                "downPayment": "Pago inicial disponible (USD)",
                "invalidDetails": "Revisa el precio de compra, el pago inicial y el puntaje de crédito."
            },
            "dashboard": {
                "title": "Mi Portafolio de Inversión",
                "subtitle": "Sigue tus oportunidades inmobiliarias",
                "welcome": "Bienvenido, {{name}}",
                "recentProperties": "Propiedades Recientes",
                "loading": "Cargando...",
                "noProperties": "No se encontraron propiedades",
                "interested": "Interesado",
                "interest": "Me Interesa",
                "interestSuccess": "¡Interés registrado exitosamente!",
                "interestRemoved": "Interés eliminado exitosamente.",
                "adminNoInterest": "Los administradores no pueden mostrar interés en propiedades",
                "alreadyInterested": "Ya has mostrado interés en esta propiedad",
                "errorAddInterest": "Error al mostrar interés: ",
                "errorRemoveInterest": "Error al eliminar interés: ",
                "interestedInProperty": "Interesado en la propiedad",
                "errorGenericInterest": "Ocurrió un error al procesar tu interés",
                "stats": {
                    "totalProperties": "Propiedades Totales",
                    "available": "Disponibles",
                    "onSale": "No disponibles",
                    "sold": "Vendidas",
                    "portfolioValue": "Valor del Portafolio",
                    "totalArv": "ARV Total",
                    "avgRoi": "ROI Prom.",
                    "active": "Propiedades Activas",
                    "interested": "Interesado",
                    "roi": "ROI Objetivo Prom."
                }
            },
            "properties": {
                "title": "Global 360",
                "subtitle": "Explora y gestiona las oportunidades inmobiliarias disponibles",
                "list": {
                    "title": "Inventario Disponible",
                    "total": "Total: {{count}} propiedades",
                    "loading": "Cargando propiedades...",
                    "noProperties": "No hay propiedades que coincidan con los criterios",
                    "arv": "ARV",
                    "rent": "Renta",
                    "gallery": "Galería de Fotos",
                    "filters": {
                        "title": "Filtros",
                        "searchPlaceholder": "Buscar por dirección, ciudad...",
                        "status": "Filtrar por estado",
                        "all": "Todas las Propiedades",
                        "available": "Disponibles",
                        "onSale": "No disponibles",
                        "sold": "Vendidas"
                    },
                    "status": {
                        "available": "Disponible",
                        "onSale": "No disponible",
                        "sold": "Vendida"
                    },
                    "beds": "Habitaciones",
                    "bed": "Habitacion",
                    "baths": "Baños",
                    "bath": "Baño",
                    "sqft": "Pies Cuadrados",
                    "labels": {
                        "rent": "Renta Mensual"
                    },
                    "actions": {
                        "view": "Ver Detalles",
                        "interest": "Me Interesa",
                        "removeInterest": "Quitar Interés",
                        "share": "Compartir PDF",
                        "sharing": "Generando...",
                        "pdfGenerating": "Generando reporte PDF...",
                        "shareSuccess": "PDF compartido con éxito",
                        "shareError": "Error al compartir PDF: "
                    },
                    "messages": {
                        "interestAdded": "¡Interés registrado! Te contactaremos pronto.",
                        "interestRemoved": "Interés eliminado exitosamente."
                    },
                    "delete": {
                        "title": "Eliminar Propiedad",
                        "description": "¿Estás seguro de que quieres eliminar \"{{title}}\"? Esta acción no se puede deshacer.",
                        "cancel": "Cancelar",
                        "confirm": "Eliminar"
                    }
                },
                "interests": {
                    "title": "Consultas"
                }
            },
            "admin": {
                "title": "Panel de Administración",
                "subtitle": "Gestiona usuarios y propiedades del sistema",
                "roleBadge": "Administrador: {{email}}",
                "tabs": {
                    "overview": "Resumen",
                    "users": "Gestión de Usuarios",
                    "properties": "Inventario",
                    "interests": "Intereses"
                },
                "stats": {
                    "totalUsers": "Usuarios Totales",
                    "subtitleUsers": "Registrados en la plataforma",
                    "activeUsers": "Usuarios Activos",
                    "subtitleActiveUsers": "Aprobados y activos",
                    "subtitleProperties": "Inventario actual",
                    "subtitleInterests": "Intereses pendientes"
                },
                "actions": {
                    "title": "Acciones Rápidas",
                    "subtitle": "Tareas administrativas comunes",
                    "viewUsers": "Gestionar Usuarios",
                    "manageProperties": "Gestionar Inventario",
                    "systemSettings": "Ajustes del Sistema"
                },
                "activity": {
                    "title": "Actividad Reciente",
                    "subtitle": "Últimos eventos de la plataforma",
                    "loading": "Cargando actividad...",
                    "empty": "Sin actividad reciente",
                    "newUser": "Nuevo usuario: {{name}}",
                    "propertyCreated": "Propiedad creada: {{title}}",
                    "interestCreated": "{{name}} interesado en {{title}}"
                },
                "interests": {
                    "title": "Intereses en Propiedades",
                    "loading": "Cargando intereses...",
                    "registeredOn": "Registrado: {{date}}",
                    "empty": {
                        "title": "No hay intereses registrados",
                        "description": "Nadie ha mostrado interés en las propiedades todavía."
                    },
                    "status": {
                        "pending": "Pendiente",
                        "contacted": "Contactado",
                        "rejected": "Rechazado"
                    },
                    "actions": {
                        "contact": "Contactar",
                        "reject": "Rechazar",
                        "markPending": "Marcar Pendiente",
                        "reconsider": "Reconsiderar"
                    },
                    "messages": {
                        "loadingError": "Error al cargar intereses",
                        "updateError": "Error al actualizar estado",
                        "updateSuccess": "Estado actualizado exitosamente"
                    }
                },
                "properties": {
                    "title": "Gestión de Inventario",
                    "subtitle": "Crea, edita y elimina propiedades del catálogo",
                    "add": "Agregar Propiedad",
                    "addTitle": "Agregar Nueva Propiedad",
                    "editTitle": "Editar Propiedad",
                    "form": {
                        "titleEdit": "Editar Propiedad",
                        "titleNew": "Agregar Nueva Propiedad",
                        "description": "Completa los detalles a continuación para gestionar la información de la propiedad.",
                        "tabs": {
                            "basic": "Información Básica",
                            "financial": "Información Financiera",
                            "media": "Imágenes"
                        },
                        "sections": {
                            "manualInputs": "Entradas Manuales",
                            "automatedResults": "Resultados Financieros Automáticos",
                            "fixAndFlip": "Cálculos Fix & Flip",
                            "rent": "Cálculos de Renta"
                        },
                        "fields": {
                            "title": "Título",
                            "titlePlaceholder": "Ej: Casa de 3 habitaciones en el centro",
                            "type": "Tipo de Propiedad",
                            "typePlaceholder": "Ej: Casa, Apartamento, Terreno",
                            "address": "Dirección",
                            "addressPlaceholder": "Calle Principal #123",
                            "city": "Ciudad",
                            "state": "Estado",
                            "zipCode": "Código Postal",
                            "bedrooms": "Habitaciones",
                            "bathrooms": "Baños",
                            "sqft": "Metros Cuadrados",
                            "yearBuilt": "Año Construcción",
                            "description": "Descripción",
                            "descriptionPlaceholder": "Describe la propiedad...",
                            "status": "Estado",
                            "price": "Precio ($)",
                            "arv": "Valor Después de Reparación (ARV) ($)",
                            "roi": "ROI (%)",
                            "rehab": "Costo de Reparación ($)",
                            "rent": "Renta Mensual ($)",
                            "otherCosts": "Otros costos (cierre y mantenimiento) ($)",
                            "operatingExpenses": "Gastos Operativos Mensuales ($)",
                            "totalInvestment": "Inversión Total",
                            "netProfit": "Ganancia Neta",
                            "annualIncome": "Ingreso Anual",
                            "annualNoi": "NOI Anual",
                            "capRate": "Tasa de Capitalización (%)",
                            "images": "Imágenes de la Propiedad",
                            "imagesHint": "Puedes subir múltiples imágenes. La primera será la principal.",
                            "primary": "Principal"
                        },
                        "actions": {
                            "save": "Guardar Propiedad",
                            "saving": "Guardando...",
                            "update": "Actualizar Propiedad",
                            "create": "Crear Propiedad",
                            "uploadDesktop": "Cargar desde el escritorio",
                            "uploadDropbox": "Cargar desde Dropbox"
                        }
                    }
                },
                "users": {
                    "title": "Gestión de Usuarios",
                    "subtitle": "Administra todos los usuarios registrados y sus permisos",
                    "update": "Actualizar",
                    "loading": "Cargando usuarios...",
                    "registeredTitle": "Usuarios Registrados",
                    "total": "Total: {{count}} usuarios",
                    "table": {
                        "user": "Usuario",
                        "email": "Correo electrónico",
                        "role": "Rol",
                        "status": "Estado",
                        "emailConfirmed": "Correo confirmado",
                        "lastLogin": "Último acceso",
                        "actions": "Acciones"
                    },
                    "status": {
                        "approved": "Aprobado",
                        "pending": "Pendiente",
                        "never": "Nunca",
                        "noName": "Sin nombre"
                    },
                    "actions": {
                        "confirmEmail": "Confirmar correo",
                        "quickApprove": "Aprobar Rápido",
                        "changeRole": "Cambiar Rol",
                        "generateCode": "Generar Código",
                        "delete": "Eliminar"
                    },
                    "dialogs": {
                        "role": {
                            "title": "Gestionar Usuario",
                            "description": "Gestiona el rol y aprobación de {{name}}",
                            "label": "Nuevo Rol",
                            "approve": "Aprobar",
                            "reject": "Rechazar",
                            "update": "Actualizar Rol"
                        },
                        "code": {
                            "title": "Generar código de administrador",
                            "description": "Genera un código para que {{name}} pueda registrarse como administrador",
                            "generatedLabel": "Código generado:",
                            "copyHint": "Copia este código y compártelo con el usuario",
                            "generate": "Generar Código",
                            "close": "Cerrar"
                        }
                    },
                    "messages": {
                        "roleUpdated": "Rol de {{name}} actualizado a {{role}}",
                        "approved": "Usuario {{name}} aprobado exitosamente",
                        "approvedWithEmail": "Usuario {{name}} aprobado correctamente. Correo confirmado: {{status}}",
                        "rejected": "Usuario {{name}} rechazado",
                        "emailConfirmed": "Correo confirmado correctamente",
                        "codeGenerated": "Código generado para {{name}}: {{code}}",
                        "deleteConfirm": "¿Estás seguro de que quieres eliminar este usuario? Esta acción no se puede deshacer.",
                        "deleted": "Usuario eliminado exitosamente",
                        "partial": "Parcialmente",
                        "yes": "Sí",
                        "sendReset": "Enviar enlace de restablecimiento",
                        "resetSent": "Correo de restablecimiento enviado a {{email}}"
                    }
                }
            },
            "common": {
                "language": "Idioma",
                "loading": "Cargando...",
                "cancel": "Cancelar",
                "confirm": "Confirmar"
            },
            "login": {
                "heroTitle1": "Transforma propiedades",
                "heroTitle2": "en grandes oportunidades.",
                "heroSubtitle": "Herramientas y recursos para aprender, analizar y gestionar proyectos Fix & Flip a tu ritmo.",
                "welcomeTitle": "Bienvenido a Global 360",
                "welcomeSubtitle": "Accede a tus herramientas.",
                "createTitle": "Crea tu cuenta en Global 360",
                "createSubtitle": "Acceso inmediato. Elige tu idioma de preferencia.",
                "remember": "Recordarme",
                "or": "o",
                "haveAccount": "¿Ya tienes cuenta?",
                "goSignIn": "Inicia sesión",
                "languageLabel": "Idioma de preferencia",
                "languageRequired": "Elige tu idioma de preferencia",
                "languageEs": "Español",
                "languageEn": "English",
                "before": "ANTES",
                "after": "DESPUÉS",
                "featureInventory": "Inventory",
                "featureCalculator": "Calculadora",
                "featurePM": "Project Management",
                "signUpReady": "Tu cuenta está lista. ¡Bienvenido a Global 360!",
                "showPassword": "Mostrar contraseña",
                "hidePassword": "Ocultar contraseña",
                "title": "Inventario de Propiedades",
                "subtitle": "Accede al portal inmobiliario premium",
                "signIn": "Iniciar Sesión",
                "signUp": "Crear Cuenta",
                "email": "Correo Electrónico",
                "password": "Contraseña",
                "forgotPassword": "¿Olvidaste tu contraseña?",
                "signingIn": "Iniciando sesión...",
                "fullName": "Nombre Completo",
                "creating": "Creando cuenta...",
                "createAccount": "Registrarse",
                "loginFailed": "Error al iniciar sesión: ",
                "loginSuccess": "Sesión iniciada correctamente",
                "signUpFailed": "Error al registrarse: ",
                "signUpSuccess": "Revisa tu correo para confirmar tu cuenta",
                "backToLogin": "Volver al inicio",
                "phone": "Número de teléfono",
                "phonePlaceholder": "Ej. 300 123 4567",
                "phoneInvalid": "Ingresa un número de teléfono válido"
            },
            "resetPassword": {
                "title": "Recuperar Contraseña",
                "description": "Ingresa tu correo para recibir un enlace de restablecimiento",
                "emailLabel": "Correo Electrónico",
                "sending": "Enviando enlace...",
                "sendButton": "Enviar Enlace",
                "error": "Error: ",
                "success": "¡Enlace enviado! Revisa tu bandeja de entrada",
                "newPasswordTitle": "Crear Nueva Contraseña",
                "newPasswordDescription": "Ingresa tu nueva contraseña a continuación",
                "passwordLabel": "Nueva Contraseña",
                "confirmPasswordLabel": "Confirmar Nueva Contraseña",
                "updating": "Actualizando...",
                "updateButton": "Actualizar Contraseña",
                "checkingLink": "Verificando tu enlace...",
                "linkInvalidTitle": "Este enlace venció o ya fue usado",
                "linkInvalidDescription": "Por seguridad, los enlaces de contraseña valen 1 hora y solo se pueden usar una vez. Solicita un enlace nuevo y usa el correo más reciente.",
                "requestNewLink": "Solicitar un enlace nuevo",
                "sentTitle": "Revisa tu correo",
                "sentDescription": "Te enviamos un enlace a {{email}} para restablecer tu contraseña. Vence en 1 hora. Si no lo ves, revisa tu carpeta de spam.",
                "noAccountTitle": "No encontramos una cuenta con este correo",
                "noAccountText": "{{email}} no está registrado en Global 360. Revisa que esté bien escrito o elige tu paquete para obtener acceso.",
                "noAccountCta": "Ver los paquetes",
                "tooSoon": "Espera un minuto antes de pedir otro enlace.",
                "resend": "Reenviar enlace",
                "passwordMismatch": "Las contraseñas no coinciden",
                "passwordMinLength": "La contraseña debe tener al menos 6 caracteres",
                "updateError": "Error al actualizar: ",
                "updateSuccess": "Contraseña actualizada correctamente"
            }
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        supportedLngs: ['en', 'es'],
        load: 'languageOnly',
        detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'] },
        defaultNS: 'translation',
        interpolation: {
            escapeValue: false
        }
    });

if (typeof document !== 'undefined') {
    const setDocumentLanguage = (language: string) => {
        document.documentElement.lang = language.startsWith('es') ? 'es' : 'en';
    };
    setDocumentLanguage(i18n.resolvedLanguage || i18n.language || 'en');
    i18n.on('languageChanged', setDocumentLanguage);
}

export default i18n;
