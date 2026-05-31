export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Mobiles' | 'Laptops' | 'Audio' | 'Wearables' | 'Accessories';
  price: number;
  discountPrice?: number;
  rating: number;
  reviewsCount: number;
  description: string;
  images: string[];
  stock: number;
  specs: Record<string, string>;
  reviews: ProductReview[];
  featured?: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: {
    street: string;
    city: string;
    zipCode: string;
    country: string;
  };
  status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered';
  createdAt: string;
  paymentMethod: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isAdmin: boolean;
}

export interface ChatSession {
  userId: string;
  userName: string;
  userAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'grid' },
  { id: 'Mobiles', name: 'Mobiles', icon: 'smartphone' },
  { id: 'Laptops', name: 'Laptops', icon: 'laptop' },
  { id: 'Audio', name: 'Audio', icon: 'headphones' },
  { id: 'Wearables', name: 'Wearables', icon: 'watch' },
  { id: 'Accessories', name: 'Accessories', icon: 'plug' },
];

export const BRANDS = ['Apple', 'Samsung', 'Sony', 'Asus', 'Bose', 'Logitech', 'Dell', 'OnePlus'];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'iPhone 15 Pro Max',
    brand: 'Apple',
    category: 'Mobiles',
    price: 1199,
    discountPrice: 1149,
    rating: 4.8,
    reviewsCount: 124,
    description: 'The iPhone 15 Pro Max is forged in titanium and features the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1695048132924-f72ffbdcd1c3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1695048133137-b4d4554be5f6?auto=format&fit=crop&w=600&q=80',
    ],
    stock: 25,
    specs: {
      'Screen Size': '6.7 inches OLED Super Retina XDR',
      'Processor': 'Apple A17 Pro (3nm)',
      'Storage': '256GB / 512GB / 1TB',
      'Camera': '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto',
      'Battery Life': 'Up to 29 hours video playback',
      'Weight': '221 grams'
    },
    reviews: [
      { id: 'rev_1_1', userName: 'John Doe', rating: 5, comment: 'Absolutely stellar battery life and premium build!', date: '2026-05-15' },
      { id: 'rev_1_2', userName: 'Sarah Jenkins', rating: 4, comment: 'Camera zoom is amazing, but it is quite expensive.', date: '2026-05-20' }
    ],
    featured: true
  },
  {
    id: 'prod_2',
    name: 'ROG Strix Scar 16 Gaming Laptop',
    brand: 'Asus',
    category: 'Laptops',
    price: 2499,
    discountPrice: 2399,
    rating: 4.7,
    reviewsCount: 42,
    description: 'Rule the battlefield with the brand-new ROG Strix Scar 16. Featuring an Intel Core i9-13980HX processor and NVIDIA GeForce RTX 4080 Laptop GPU, this laptop handles the most demanding games with ease.',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80',
    ],
    stock: 8,
    specs: {
      'Processor': 'Intel Core i9-13980HX',
      'Graphics': 'NVIDIA GeForce RTX 4080 (12GB)',
      'RAM': '32GB DDR5 4800MHz',
      'Storage': '1TB PCIe 4.0 NVMe M.2 SSD',
      'Display': '16-inch QHD+ 240Hz Nebula HDR Display',
      'Operating System': 'Windows 11 Home'
    },
    reviews: [
      { id: 'rev_2_1', userName: 'Alex R.', rating: 5, comment: 'Runs everything on Ultra at insane frame rates. Thermals are good too!', date: '2026-05-02' }
    ],
    featured: true
  },
  {
    id: 'prod_3',
    name: 'WH-1000XM5 Wireless Headphones',
    brand: 'Sony',
    category: 'Audio',
    price: 398,
    discountPrice: 348,
    rating: 4.9,
    reviewsCount: 310,
    description: 'The WH-1000XM5 headphones rewrite the rules for distraction-free listening. Two processors control 8 microphones for unprecedented noise canceling and exceptional call quality.',
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33faf9c1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=80',
    ],
    stock: 50,
    specs: {
      'Battery Life': 'Up to 30 hours (ANC ON) / 38 hours (ANC OFF)',
      'Noise Cancelling': 'Industry Leading Auto NC Optimizer',
      'Bluetooth Version': 'Bluetooth 5.2',
      'Charging Time': 'Quick charge (3 min charge = 3 hours playback)',
      'Voice Assistant': 'Google Assistant, Alexa, Siri'
    },
    reviews: [
      { id: 'rev_3_1', userName: 'David Miller', rating: 5, comment: 'The active noise cancelling is spooky good. Very comfortable to wear for hours.', date: '2026-05-18' },
      { id: 'rev_3_2', userName: 'Emily Watson', rating: 4.8, comment: 'Sound signature is clean and balanced. Touch controls are very responsive.', date: '2026-05-25' }
    ],
    featured: true
  },
  {
    id: 'prod_4',
    name: 'Galaxy Watch 6 Classic',
    brand: 'Samsung',
    category: 'Wearables',
    price: 399,
    rating: 4.5,
    reviewsCount: 88,
    description: 'Get the look of a classic watch with the power of a modern smartwatch. The Galaxy Watch 6 Classic features a sleek rotating bezel, advanced sleep coaching, personalized heart rate zones, and body composition analysis.',
    images: [
      'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80',
    ],
    stock: 15,
    specs: {
      'Display': '1.5-inch Super AMOLED (Rotating Bezel)',
      'Processor': 'Exynos W930 Dual-Core 1.4GHz',
      'RAM & Storage': '2GB RAM + 16GB Storage',
      'OS': 'Wear OS Powered by Samsung',
      'Sensors': 'BioActive Sensor, Temperature Sensor, Barometer, Gyro, Compass'
    },
    reviews: [
      { id: 'rev_4_1', userName: 'Mark T.', rating: 4, comment: 'Rotating bezel is back and feels awesome. Battery lasts a full day, sometimes two.', date: '2026-04-30' }
    ],
    featured: false
  },
  {
    id: 'prod_5',
    name: 'MX Master 3S Wireless Mouse',
    brand: 'Logitech',
    category: 'Accessories',
    price: 99,
    discountPrice: 89,
    rating: 4.8,
    reviewsCount: 198,
    description: 'An icon remastered. The MX Master 3S features an 8K DPI track-on-glass sensor, Quiet Click switches, and the MagSpeed electromagnetic scroll wheel for ultimate speed and precision.',
    images: [
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
    ],
    stock: 120,
    specs: {
      'Sensor Technology': 'Darkfield high precision (8000 DPI)',
      'Buttons': '7 buttons (Left/Right-click, Back/Forward, App-Switch, Wheel mode-shift, Middle click)',
      'Battery': 'Rechargeable Li-Po (500 mAh) battery, 70 days on full charge',
      'Wireless Range': '10 meters (Bluetooth and Logi Bolt USB Receiver)'
    },
    reviews: [
      { id: 'rev_5_1', userName: 'Lucas G.', rating: 5, comment: 'Best productivity mouse on the market, hands down. Magnet wheel is magic.', date: '2026-05-12' }
    ],
    featured: false
  },
  {
    id: 'prod_6',
    name: 'Dell XPS 15 Laptop',
    brand: 'Dell',
    category: 'Laptops',
    price: 1899,
    discountPrice: 1749,
    rating: 4.6,
    reviewsCount: 75,
    description: 'Crafted with premium materials, the XPS 15 is cut from CNC machined aluminum, carbon fiber, and woven glass fiber. Experience jaw-dropping performance and an immersive 16:10 OLED display.',
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    ],
    stock: 10,
    specs: {
      'Processor': 'Intel Core i7-13700H',
      'Graphics': 'NVIDIA GeForce RTX 4050',
      'RAM': '16GB DDR5 Dual Channel',
      'Storage': '512GB M.2 NVMe SSD',
      'Display': '15.6-inch 3.5K OLED InfinityEdge Touch'
    },
    reviews: [],
    featured: false
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord_1',
    userId: 'user_1',
    userName: 'Ayan Khan',
    items: [
      {
        productId: 'prod_3',
        name: 'WH-1000XM5 Wireless Headphones',
        brand: 'Sony',
        price: 348,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1618384887929-16ec33faf9c1?auto=format&fit=crop&w=600&q=80'
      },
      {
        productId: 'prod_5',
        name: 'MX Master 3S Wireless Mouse',
        brand: 'Logitech',
        price: 89,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80'
      }
    ],
    totalAmount: 437,
    shippingAddress: {
      street: '123 Tech Avenue',
      city: 'Silicon Valley',
      zipCode: '94025',
      country: 'USA'
    },
    status: 'Shipped',
    createdAt: '2026-05-28T14:32:00.000Z',
    paymentMethod: 'Credit Card'
  },
  {
    id: 'ord_2',
    userId: 'user_1',
    userName: 'Ayan Khan',
    items: [
      {
        productId: 'prod_1',
        name: 'iPhone 15 Pro Max',
        brand: 'Apple',
        price: 1149,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80'
      }
    ],
    totalAmount: 1149,
    shippingAddress: {
      street: '123 Tech Avenue',
      city: 'Silicon Valley',
      zipCode: '94025',
      country: 'USA'
    },
    status: 'Pending',
    createdAt: '2026-05-31T09:15:00.000Z',
    paymentMethod: 'Cash on Delivery'
  }
];

export const MOCK_CHATS: ChatSession[] = [
  {
    userId: 'user_1',
    userName: 'Ayan Khan',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
    lastMessage: 'Hi, I need help tracking my order #ord_1.',
    lastMessageTime: '04:30 PM',
    unreadCount: 1,
    messages: [
      {
        id: 'msg_1_1',
        senderId: 'user_1',
        senderName: 'Ayan Khan',
        text: 'Hello, support team!',
        timestamp: '2026-05-31T11:20:00.000Z',
        isAdmin: false
      },
      {
        id: 'msg_1_2',
        senderId: 'user_2',
        senderName: 'Support Agent',
        text: 'Hi Ayan! How can I assist you today?',
        timestamp: '2026-05-31T11:21:00.000Z',
        isAdmin: true
      },
      {
        id: 'msg_1_3',
        senderId: 'user_1',
        senderName: 'Ayan Khan',
        text: 'Hi, I need help tracking my order #ord_1.',
        timestamp: '2026-05-31T11:22:00.000Z',
        isAdmin: false
      }
    ]
  }
];
