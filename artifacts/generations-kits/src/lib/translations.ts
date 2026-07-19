export type Lang = 'en' | 'ar';

export const t: Record<Lang, Record<string, string>> = {
  en: {
    // Nav
    home: 'Home', search: 'Search', cart: 'Cart', wishlist: 'Wishlist',
    account: 'Account', login: 'Login', logout: 'Logout', register: 'Register',
    admin: 'Admin', track: 'Track Order', compare: 'Compare',

    // Home sections
    hero_title: '26 Seasons. One Archive.',
    hero_sub: 'A curated museum of football\'s greatest shirts from 2000 to 2026.',
    hero_cta: 'Shop Now',
    featured: 'Featured Jerseys', bestsellers: 'Best Sellers',
    new_arrivals: 'New Arrivals', limited: 'Limited Edition',
    popular_clubs: 'Popular Clubs', national_teams: 'National Teams',
    season_collections: 'Season Collections', trending: 'Trending Now',
    latest: 'Latest Releases', why_us: 'Why Choose Us',
    newsletter_title: 'Join the Archive', newsletter_sub: 'Be the first to know about new arrivals and exclusive drops.',
    newsletter_placeholder: 'Your email address', newsletter_btn: 'Subscribe',
    customer_reviews: 'What Fans Say',
    view_all: 'View All', see_more: 'See More',

    // Filters
    filter_by: 'Filter By', sort_by: 'Sort By', clear: 'Clear Filters',
    all: 'All', clubs: 'Clubs', national: 'National Teams',
    season: 'Season', competition: 'Competition', league: 'League',
    brand: 'Brand', price: 'Price', availability: 'Availability',
    size: 'Size', in_stock: 'In Stock', low_stock: 'Low Stock',
    out_of_stock: 'Out of Stock',
    sort_newest: 'Newest', sort_oldest: 'Oldest',
    sort_price_asc: 'Price: Low to High', sort_price_desc: 'Price: High to Low',
    sort_popular: 'Most Popular', sort_rating: 'Top Rated',

    // Product
    add_to_cart: 'Add to Cart', added: 'Added!', select_size: 'Select a Size',
    quick_view: 'Quick View', quick_buy: 'Quick Buy',
    size_guide: 'Size Guide', description: 'Description',
    related: 'More from this Club', similar: 'Similar Era Classics',
    recently_viewed: 'Recently Viewed', recommended: 'Recommended for You',
    share: 'Share', copy_link: 'Copy Link', copied: 'Copied!',
    quantity: 'Quantity', old_price: 'Was', discount: 'OFF',
    zoom: 'Click to zoom',

    // Cart
    your_cart: 'Your Cart', empty_cart: 'Your cart is empty',
    browse_kits: 'Browse Kits', subtotal: 'Subtotal',
    shipping: 'Shipping', total: 'Total', coupon: 'Coupon Code',
    apply: 'Apply', continue_shopping: 'Continue Shopping',
    checkout_btn: 'Proceed to Checkout', confirm_whatsapp: 'Order via WhatsApp',
    free_shipping: 'Free Shipping', shipping_calc: 'Calculated at checkout',

    // Checkout
    checkout: 'Checkout', order_summary: 'Order Summary',
    customer_info: 'Customer Information', full_name: 'Full Name',
    phone: 'Phone Number', email: 'Email (optional)', wilaya: 'Wilaya',
    city: 'City / Commune', address: 'Address', notes: 'Delivery Notes',
    payment: 'Payment Method', cod: 'Cash on Delivery',
    bank_transfer: 'Bank Transfer', place_order: 'Place Order',

    // Account
    my_account: 'My Account', my_orders: 'My Orders',
    my_addresses: 'My Addresses', notifications: 'Notifications',
    profile: 'Profile', settings: 'Settings',
    forgot_password: 'Forgot Password?', no_account: 'Don\'t have an account?',
    have_account: 'Already have an account?', sign_in: 'Sign In',
    sign_up: 'Sign Up', password: 'Password', confirm_password: 'Confirm Password',

    // Order tracking
    track_order: 'Track Your Order', order_code: 'Order Code',
    track_btn: 'Track', order_status: 'Order Status',
    status_pending: 'Pending', status_confirmed: 'Confirmed',
    status_packed: 'Packed', status_shipped: 'Shipped',
    status_delivered: 'Delivered', status_cancelled: 'Cancelled',

    // Admin
    dashboard: 'Dashboard', products: 'Products', orders: 'Orders',
    customers: 'Customers', categories: 'Categories', inventory: 'Inventory',
    messages: 'Messages', reviews: 'Reviews', discounts: 'Discounts',
    coupons: 'Coupons', website_settings: 'Website Settings',
    total_sales: 'Total Sales', total_orders: 'Total Orders',
    total_products: 'Total Products', total_customers: 'Total Customers',

    // Common
    back: 'Back', close: 'Close', save: 'Save', cancel: 'Cancel',
    loading: 'Loading...', error: 'Error', success: 'Success',
    no_results: 'No results found', kits_found: 'kits found',
    load_more: 'Load More', showing: 'Showing',
  },
  ar: {
    // Nav
    home: 'الرئيسية', search: 'البحث', cart: 'السلة', wishlist: 'المفضلة',
    account: 'حسابي', login: 'تسجيل الدخول', logout: 'خروج', register: 'إنشاء حساب',
    admin: 'لوحة التحكم', track: 'تتبع الطلب', compare: 'المقارنة',

    // Home sections
    hero_title: '26 موسم. أرشيف واحد.',
    hero_sub: 'متحف مختار من أعظم قمصان كرة القدم من 2000 إلى 2026.',
    hero_cta: 'تسوق الآن',
    featured: 'قمصان مميزة', bestsellers: 'الأكثر مبيعاً',
    new_arrivals: 'وصل حديثاً', limited: 'إصدار محدود',
    popular_clubs: 'الأندية الشهيرة', national_teams: 'المنتخبات الوطنية',
    season_collections: 'مجموعات الموسم', trending: 'الأكثر رواجاً',
    latest: 'آخر الإصدارات', why_us: 'لماذا تختارنا',
    newsletter_title: 'انضم للأرشيف', newsletter_sub: 'كن أول من يعلم بالوصولات الجديدة والإصدارات الحصرية.',
    newsletter_placeholder: 'بريدك الإلكتروني', newsletter_btn: 'اشتراك',
    customer_reviews: 'ماذا يقول المشجعون',
    view_all: 'عرض الكل', see_more: 'مشاهدة المزيد',

    // Filters
    filter_by: 'تصفية', sort_by: 'ترتيب', clear: 'مسح الفلاتر',
    all: 'الكل', clubs: 'الأندية', national: 'المنتخبات',
    season: 'الموسم', competition: 'البطولة', league: 'الدوري',
    brand: 'العلامة', price: 'السعر', availability: 'التوفر',
    size: 'المقاس', in_stock: 'متوفر', low_stock: 'كمية محدودة',
    out_of_stock: 'نفد المخزون',
    sort_newest: 'الأحدث', sort_oldest: 'الأقدم',
    sort_price_asc: 'السعر: الأقل أولاً', sort_price_desc: 'السعر: الأعلى أولاً',
    sort_popular: 'الأكثر شعبية', sort_rating: 'الأعلى تقييماً',

    // Product
    add_to_cart: 'أضف للسلة', added: 'تمت الإضافة!', select_size: 'اختر المقاس',
    quick_view: 'معاينة سريعة', quick_buy: 'شراء سريع',
    size_guide: 'دليل المقاسات', description: 'الوصف',
    related: 'المزيد من هذا النادي', similar: 'كلاسيكيات من نفس الحقبة',
    recently_viewed: 'شاهدت مؤخراً', recommended: 'موصى به لك',
    share: 'مشاركة', copy_link: 'نسخ الرابط', copied: 'تم النسخ!',
    quantity: 'الكمية', old_price: 'كان', discount: 'خصم',
    zoom: 'اضغط للتكبير',

    // Cart
    your_cart: 'سلتك', empty_cart: 'سلتك فارغة',
    browse_kits: 'تصفح القمصان', subtotal: 'المجموع الجزئي',
    shipping: 'الشحن', total: 'المجموع الكلي', coupon: 'كود الخصم',
    apply: 'تطبيق', continue_shopping: 'مواصلة التسوق',
    checkout_btn: 'إتمام الطلب', confirm_whatsapp: 'الطلب عبر واتساب',
    free_shipping: 'شحن مجاني', shipping_calc: 'يُحسب عند الدفع',

    // Checkout
    checkout: 'إتمام الطلب', order_summary: 'ملخص الطلب',
    customer_info: 'بيانات العميل', full_name: 'الاسم الكامل',
    phone: 'رقم الهاتف', email: 'البريد الإلكتروني (اختياري)', wilaya: 'الولاية',
    city: 'البلدية', address: 'العنوان', notes: 'ملاحظات التوصيل',
    payment: 'طريقة الدفع', cod: 'الدفع عند الاستلام',
    bank_transfer: 'تحويل بنكي', place_order: 'تأكيد الطلب',

    // Account
    my_account: 'حسابي', my_orders: 'طلباتي',
    my_addresses: 'عناويني', notifications: 'الإشعارات',
    profile: 'الملف الشخصي', settings: 'الإعدادات',
    forgot_password: 'نسيت كلمة المرور؟', no_account: 'ليس لديك حساب؟',
    have_account: 'لديك حساب بالفعل؟', sign_in: 'دخول',
    sign_up: 'تسجيل', password: 'كلمة المرور', confirm_password: 'تأكيد كلمة المرور',

    // Order tracking
    track_order: 'تتبع طلبك', order_code: 'رمز الطلب',
    track_btn: 'تتبع', order_status: 'حالة الطلب',
    status_pending: 'قيد الانتظار', status_confirmed: 'مؤكد',
    status_packed: 'تم التعبئة', status_shipped: 'تم الشحن',
    status_delivered: 'تم التسليم', status_cancelled: 'ملغى',

    // Admin
    dashboard: 'لوحة التحكم', products: 'المنتجات', orders: 'الطلبات',
    customers: 'العملاء', categories: 'الفئات', inventory: 'المخزون',
    messages: 'الرسائل', reviews: 'التقييمات', discounts: 'التخفيضات',
    coupons: 'كوبونات', website_settings: 'إعدادات الموقع',
    total_sales: 'إجمالي المبيعات', total_orders: 'إجمالي الطلبات',
    total_products: 'إجمالي المنتجات', total_customers: 'إجمالي العملاء',

    // Common
    back: 'رجوع', close: 'إغلاق', save: 'حفظ', cancel: 'إلغاء',
    loading: 'جاري التحميل...', error: 'خطأ', success: 'تم بنجاح',
    no_results: 'لا توجد نتائج', kits_found: 'قميص موجود',
    load_more: 'تحميل المزيد', showing: 'عرض',
  },
};

export const wilayas = [
  'أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار',
  'البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر',
  'الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة',
  'قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض',
  'إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي',
  'خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت',
  'غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس',
  'عين صالح','عين قزام','توقرت','جانت','المغير','المنيعة',
];
