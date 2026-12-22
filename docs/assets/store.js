/* Sabooq Static Demo — Shared State & Realtime Sync (BroadcastChannel + localStorage) */
(function (global) {
  const STORAGE_KEY = 'sabooq_static_demo_state_v1';
  const CHANNEL_NAME = 'sabooq-static-demo-sync-v1';
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  const MODS = {
    size: {
      id: 'size', nameAr: 'الحجم', nameEn: 'Size', min: 1, max: 1,
      options: [
        { id: 's', nameAr: 'صغير', nameEn: 'Short', delta: 0, def: true },
        { id: 'm', nameAr: 'وسط', nameEn: 'Tall', delta: 2 },
        { id: 'l', nameAr: 'كبير', nameEn: 'Grande', delta: 4 }
      ]
    },
    milk: {
      id: 'milk', nameAr: 'نوع الحليب', nameEn: 'Milk', min: 0, max: 1,
      options: [
        { id: 'whole', nameAr: 'حليب كامل الدسم', nameEn: 'Whole milk', delta: 0, def: true },
        { id: 'skim', nameAr: 'حليب قليل الدسم', nameEn: 'Skimmed milk', delta: 0 },
        { id: 'oat', nameAr: 'حليب الشوفان', nameEn: 'Oat milk', delta: 3 },
        { id: 'almond', nameAr: 'حليب اللوز', nameEn: 'Almond milk', delta: 3 }
      ]
    },
    ice: {
      id: 'ice', nameAr: 'كمية الثلج', nameEn: 'Ice level', min: 1, max: 1,
      options: [
        { id: 'no', nameAr: 'بدون ثلج', nameEn: 'No ice', delta: 0 },
        { id: 'light', nameAr: 'ثلج خفيف', nameEn: 'Light ice', delta: 0 },
        { id: 'reg', nameAr: 'ثلج عادي', nameEn: 'Regular ice', delta: 0, def: true },
        { id: 'extra', nameAr: 'ثلج زيادة', nameEn: 'Extra ice', delta: 0 }
      ]
    },
    sugar: {
      id: 'sugar', nameAr: 'السكر', nameEn: 'Sugar', min: 0, max: 1,
      options: [
        { id: 'none', nameAr: 'بدون سكر', nameEn: 'No sugar', delta: 0 },
        { id: 'light', nameAr: 'سكر خفيف', nameEn: 'Light sugar', delta: 0 },
        { id: 'reg', nameAr: 'سكر عادي', nameEn: 'Regular sugar', delta: 0, def: true }
      ]
    },
    extras: {
      id: 'extras', nameAr: 'إضافات', nameEn: 'Extras', min: 0, max: 3,
      options: [
        { id: 'shot', nameAr: 'شوت إسبريسو إضافي', nameEn: 'Extra espresso shot', delta: 3 },
        { id: 'caramel', nameAr: 'صوص كراميل إضافي', nameEn: 'Extra caramel sauce', delta: 2 },
        { id: 'cream', nameAr: 'كريمة مخفوقة', nameEn: 'Whipped cream', delta: 2 }
      ]
    },
    warm: {
      id: 'warm', nameAr: 'التسخين', nameEn: 'Warming', min: 0, max: 1,
      options: [{ id: 'warm', nameAr: 'تسخين', nameEn: 'Warm it up', delta: 0 }]
    }
  };

  function createSeedState() {
    const now = Date.now();
    return {
      version: 1,
      lang: 'ar',
      ordersPaused: false,
      dailySeq: 10,
      tenant: {
        nameAr: 'محمصة نجد',
        nameEn: 'Najd Roastery',
        brandColor: '#0e7c61',
        vatNumber: '310123456700003',
        stampsRequired: 8,
        reviewThreshold: 4,
        googleMapsUrl: 'https://maps.google.com/?q=Riyadh+Demo',
        whatsapp: '+966500000000'
      },
      branches: [
        {
          id: 'najd-olaya', nameAr: 'فرع العليا', nameEn: 'Olaya Branch',
          addressAr: 'طريق العليا، الرياض', addressEn: 'Olaya St, Riyadh',
          printMode: 'KDS_BROWSER', kdsPin: '1234', active: true,
          cards: [
            { code: 'olaya-dt1', labelAr: 'مسار السيارات ١', labelEn: 'Drive-thru 1', type: 'DRIVE_THRU', taps: 342 },
            { code: 'olaya-dt2', labelAr: 'مسار السيارات ٢', labelEn: 'Drive-thru 2', type: 'DRIVE_THRU', taps: 218 },
            { code: 'olaya-t3', labelAr: 'طاولة ٣', labelEn: 'Table 3', type: 'DINE_IN', table: '3', taps: 164 },
            { code: 'olaya-counter', labelAr: 'الكاشير — سفري', labelEn: 'Counter — Takeaway', type: 'TAKEAWAY', taps: 129 }
          ]
        },
        {
          id: 'najd-malqa', nameAr: 'فرع الملقا', nameEn: 'Malqa Branch',
          addressAr: 'طريق الملك فهد، حي الملقا، الرياض', addressEn: 'King Fahd Rd, Malqa, Riyadh',
          printMode: 'NONE', kdsPin: '5678', active: true,
          cards: [
            { code: 'malqa-dt1', labelAr: 'مسار السيارات ١', labelEn: 'Drive-thru 1', type: 'DRIVE_THRU', taps: 185 },
            { code: 'malqa-t1', labelAr: 'طاولة ١', labelEn: 'Table 1', type: 'DINE_IN', table: '1', taps: 94 }
          ]
        }
      ],
      categories: [
        { id: 'coffee', nameAr: 'القهوة', nameEn: 'Coffee' },
        { id: 'cold', nameAr: 'المشروبات الباردة', nameEn: 'Cold Drinks' },
        { id: 'bakery', nameAr: 'المخبوزات', nameEn: 'Bakery' }
      ],
      products: [
        { id: 'p1', cat: 'coffee', nameAr: 'إسبريسو', nameEn: 'Espresso', descAr: 'جرعة مركزة من محمصتنا الخاصة', descEn: 'A concentrated shot of our house roast', price: 12, cal: 5, mods: ['size', 'sugar'], soldOut: false },
        { id: 'p2', cat: 'coffee', nameAr: 'أمريكانو', nameEn: 'Americano', descAr: 'إسبريسو مع ماء ساخن', descEn: 'Espresso topped with hot water', price: 14, cal: 10, mods: ['size', 'sugar', 'extras'], soldOut: false },
        { id: 'p3', cat: 'coffee', nameAr: 'لاتيه', nameEn: 'Latte', descAr: 'إسبريسو مع حليب مبخر ورغوة ناعمة', descEn: 'Espresso with steamed milk and light foam', price: 16, cal: 190, mods: ['size', 'milk', 'extras', 'sugar'], soldOut: false },
        { id: 'p4', cat: 'coffee', nameAr: 'كابتشينو', nameEn: 'Cappuccino', descAr: 'توازن مثالي بين الإسبريسو والرغوة', descEn: 'The perfect balance of espresso and foam', price: 18, cal: 140, mods: ['size', 'milk', 'extras'], soldOut: false },
        { id: 'p5', cat: 'coffee', nameAr: 'قهوة سعودية', nameEn: 'Saudi Coffee', descAr: 'دلة قهوة بالهيل والزعفران مع تمر', descEn: 'Cardamom & saffron gahwa served with dates', price: 15, cal: 5, mods: ['sugar'], soldOut: false },
        { id: 'p6', cat: 'cold', nameAr: 'آيس لاتيه', nameEn: 'Iced Latte', descAr: 'إسبريسو بارد مع الحليب والثلج', descEn: 'Chilled espresso with milk over ice', price: 20, cal: 130, mods: ['size', 'ice', 'milk', 'extras'], soldOut: false },
        { id: 'p7', cat: 'cold', nameAr: 'كولد برو', nameEn: 'Cold Brew', descAr: 'منقوع على البارد لمدة ١٨ ساعة', descEn: 'Steeped cold for 18 hours', price: 18, cal: 5, mods: ['size', 'ice'], soldOut: false },
        { id: 'p8', cat: 'cold', nameAr: 'فرابيه كراميل', nameEn: 'Caramel Frappé', descAr: 'مشروب مثلج غني بالكراميل', descEn: 'Blended iced caramel coffee', price: 22, cal: 380, mods: ['size', 'milk', 'extras'], soldOut: false },
        { id: 'p9', cat: 'bakery', nameAr: 'كرواسون', nameEn: 'Croissant', descAr: 'كرواسون زبدة فرنسي طازج', descEn: 'Freshly baked butter croissant', price: 8, cal: 260, mods: ['warm'], soldOut: false },
        { id: 'p10', cat: 'bakery', nameAr: 'كيكة الموز', nameEn: 'Banana Bread', descAr: 'شريحة كيكة موز دافئة بالجوز', descEn: 'Warm walnut banana bread slice', price: 10, cal: 340, mods: ['warm'], soldOut: false }
      ],
      orders: [
        {
          id: 'ord-10', seq: 10, branchId: 'najd-olaya', status: 'PAID',
          orderType: 'DRIVE_THRU', carDetails: 'كامري بيضاء', tableNumber: null,
          phone: '+966501234567', method: 'applepay', total: 31, subtotal: 26.96, vat: 4.04,
          notes: '', createdAt: now - 45 * 1000, paidAt: now - 40 * 1000,
          items: [
            { productId: 'p3', nameAr: 'لاتيه', nameEn: 'Latte', qty: 1, unitPrice: 23, modsAr: 'كبير · حليب الشوفان · سكر عادي', modsEn: 'Grande · Oat milk · Regular sugar', note: 'بدون سكر' },
            { productId: 'p9', nameAr: 'كرواسون', nameEn: 'Croissant', qty: 1, unitPrice: 8, modsAr: '', modsEn: '', note: '' }
          ]
        },
        {
          id: 'ord-8', seq: 8, branchId: 'najd-olaya', status: 'PAID',
          orderType: 'DINE_IN', carDetails: null, tableNumber: '2',
          phone: '+966565556677', method: 'mada', total: 15, subtotal: 13.04, vat: 1.96,
          notes: 'يرجى الاستعجال', createdAt: now - 7.6 * 60 * 1000, paidAt: now - 7.5 * 60 * 1000,
          items: [
            { productId: 'p5', nameAr: 'قهوة سعودية', nameEn: 'Saudi Coffee', qty: 1, unitPrice: 15, modsAr: 'سكر عادي', modsEn: 'Regular sugar', note: 'حار جداً' }
          ]
        },
        {
          id: 'ord-6', seq: 6, branchId: 'najd-olaya', status: 'IN_PREPARATION',
          orderType: 'DINE_IN', carDetails: null, tableNumber: '5',
          phone: '+966501234567', method: 'mada', total: 40, subtotal: 34.78, vat: 5.22,
          notes: 'يرجى الاستعجال', createdAt: now - 8.6 * 60 * 1000, paidAt: now - 8.5 * 60 * 1000,
          items: [
            { productId: 'p7', nameAr: 'كولد برو', nameEn: 'Cold Brew', qty: 2, unitPrice: 20, modsAr: 'وسط · ثلج عادي', modsEn: 'Tall · Regular ice', note: '' }
          ]
        },
        {
          id: 'ord-7', seq: 7, branchId: 'najd-olaya', status: 'IN_PREPARATION',
          orderType: 'DINE_IN', carDetails: null, tableNumber: '3',
          phone: '+966565556677', method: 'applepay', total: 30, subtotal: 26.09, vat: 3.91,
          notes: '', createdAt: now - 2.6 * 60 * 1000, paidAt: now - 2.5 * 60 * 1000,
          items: [
            { productId: 'p10', nameAr: 'كيكة الموز', nameEn: 'Banana Bread', qty: 1, unitPrice: 10, modsAr: '', modsEn: '', note: '' },
            { productId: 'p7', nameAr: 'كولد برو', nameEn: 'Cold Brew', qty: 1, unitPrice: 20, modsAr: 'وسط · ثلج خفيف', modsEn: 'Tall · Light ice', note: 'extra hot' }
          ]
        },
        {
          id: 'ord-9', seq: 9, branchId: 'najd-olaya', status: 'READY',
          orderType: 'DINE_IN', carDetails: null, tableNumber: '3',
          phone: '+966551112233', method: 'mada', total: 34, subtotal: 29.57, vat: 4.43,
          notes: '', createdAt: now - 3.8 * 60 * 1000, paidAt: now - 3.7 * 60 * 1000,
          items: [
            { productId: 'p4', nameAr: 'كابتشينو', nameEn: 'Cappuccino', qty: 1, unitPrice: 20, modsAr: 'صغير · كريمة مخفوقة', modsEn: 'Short · Whipped cream', note: '' },
            { productId: 'p1', nameAr: 'إسبريسو', nameEn: 'Espresso', qty: 1, unitPrice: 14, modsAr: 'وسط · سكر عادي', modsEn: 'Tall · Regular sugar', note: 'بدون سكر' }
          ]
        }
      ],
      reviews: [
        { id: 'rev-1', orderSeq: 4, rating: 2, isPublic: false, status: 'NEW', phone: '+966501234567', comment: 'الطلب تأخر أكثر من ١٥ دقيقة في مسار السيارات', createdAt: now - 55 * 60 * 1000 },
        { id: 'rev-2', orderSeq: 3, rating: 3, isPublic: false, status: 'IN_PROGRESS', phone: '+966551112233', comment: 'القهوة كانت باردة قليلاً', createdAt: now - 3 * 3600 * 1000 },
        { id: 'rev-3', orderSeq: 2, rating: 5, isPublic: true, status: 'RESOLVED', phone: null, comment: 'ممتاز وسريع جداً', createdAt: now - 5 * 3600 * 1000 }
      ],
      customers: [
        { phone: '+966501234567', visits: 7, stamps: 6, points: 245, spent: 245, rewardsRedeemed: 0 },
        { phone: '+966551112233', visits: 5, stamps: 5, points: 182, spent: 182, rewardsRedeemed: 0 },
        { phone: '+966565556677', visits: 4, stamps: 4, points: 140, spent: 140, rewardsRedeemed: 0 }
      ],
      weeklySales: [
        { dayAr: 'الثلاثاء', dayEn: 'Tue', total: 620 },
        { dayAr: 'الأربعاء', dayEn: 'Wed', total: 890 },
        { dayAr: 'الخميس', dayEn: 'Thu', total: 910 },
        { dayAr: 'الجمعة', dayEn: 'Fri', total: 850 },
        { dayAr: 'السبت', dayEn: 'Sat', total: 920 },
        { dayAr: 'الأحد', dayEn: 'Sun', total: 951 },
        { dayAr: 'اليوم', dayEn: 'Today', total: 840 }
      ]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    } catch {
      return createSeedState();
    }
  }

  const listeners = new Set();

  function notify(eventType, payload) {
    const state = load();
    listeners.forEach((fn) => fn(state, eventType, payload));
  }

  function save(state, eventType = 'update', payload = null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (bc) bc.postMessage({ type: eventType, payload, ts: Date.now() });
    notify(eventType, payload);
  }

  if (bc) {
    bc.onmessage = (e) => notify(e.data?.type || 'sync', e.data?.payload || null);
  }
  global.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) notify('storage', null);
  });

  function playChime() {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const now = ctx.currentTime;
      [660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.18, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.3);
      });
    } catch {}
  }

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function formatSAR(n, lang) {
    const val = Number(n || 0).toFixed(2);
    return lang === 'en' ? `${val} SAR` : `${val} ر.س`;
  }

  const Store = {
    MODS,
    getState: load,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    reset() {
      const seed = createSeedState();
      save(seed, 'reset');
      return seed;
    },
    setLang(lang) {
      const s = load();
      s.lang = lang;
      save(s, 'lang');
    },
    togglePause() {
      const s = load();
      s.ordersPaused = !s.ordersPaused;
      save(s, 'pause');
      return s.ordersPaused;
    },
    toggleSoldOut(productId) {
      const s = load();
      const p = s.products.find((x) => x.id === productId);
      if (p) p.soldOut = !p.soldOut;
      save(s, 'menu');
    },
    createOrder({ items, orderType, carDetails, tableNumber, phone, notes, method }) {
      const s = load();
      s.dailySeq += 1;
      const total = items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
      const subtotal = +(total / 1.15).toFixed(2);
      const vat = +(total - subtotal).toFixed(2);
      const order = {
        id: 'ord-' + s.dailySeq + '-' + Date.now().toString(36),
        seq: s.dailySeq,
        branchId: 'najd-olaya',
        status: 'PAID',
        orderType: orderType || 'DRIVE_THRU',
        carDetails: carDetails || null,
        tableNumber: tableNumber || null,
        phone: phone || null,
        method: method || 'applepay',
        total,
        subtotal,
        vat,
        notes: notes || '',
        createdAt: Date.now(),
        paidAt: Date.now(),
        items
      };
      s.orders.unshift(order);
      s.weeklySales[s.weeklySales.length - 1].total = +(s.weeklySales[s.weeklySales.length - 1].total + total).toFixed(2);
      save(s, 'order:created', { orderId: order.id, seq: order.seq });
      return order;
    },
    updateOrderStatus(orderId, nextStatus) {
      const s = load();
      const o = s.orders.find((x) => x.id === orderId);
      if (!o) return null;
      const prev = o.status;
      o.status = nextStatus;
      if (nextStatus === 'COMPLETED' && prev !== 'COMPLETED' && o.phone) {
        let c = s.customers.find((x) => x.phone === o.phone);
        if (!c) {
          c = { phone: o.phone, visits: 0, stamps: 0, points: 0, spent: 0, rewardsRedeemed: 0 };
          s.customers.unshift(c);
        }
        c.visits += 1;
        c.stamps += 1;
        c.points += Math.floor(o.total);
        c.spent = +(c.spent + o.total).toFixed(2);
        if (c.stamps >= s.tenant.stampsRequired) {
          c.stamps = 0;
          c.rewardsRedeemed += 1;
        }
      }
      save(s, 'order:updated', { orderId, status: nextStatus });
      return o;
    },
    addReview({ orderSeq, rating, comment, phone }) {
      const s = load();
      const isPublic = rating >= s.tenant.reviewThreshold;
      const rev = {
        id: 'rev-' + Date.now().toString(36),
        orderSeq: orderSeq || null,
        rating,
        isPublic,
        status: isPublic ? 'RESOLVED' : 'NEW',
        phone: isPublic ? null : (phone || null),
        comment: comment || '',
        createdAt: Date.now()
      };
      s.reviews.unshift(rev);
      save(s, 'review:created', rev);
      return rev;
    },
    updateReviewStatus(revId, status) {
      const s = load();
      const r = s.reviews.find((x) => x.id === revId);
      if (r) r.status = status;
      save(s, 'review:updated');
    },
    updateSettings(patch) {
      const s = load();
      Object.assign(s.tenant, patch);
      save(s, 'settings');
    },
    addProduct(prod) {
      const s = load();
      s.products.push({
        id: 'p-' + Date.now().toString(36),
        cat: prod.cat || 'coffee',
        nameAr: prod.nameAr,
        nameEn: prod.nameEn || prod.nameAr,
        descAr: prod.descAr || '',
        descEn: prod.descEn || '',
        price: Number(prod.price) || 15,
        cal: Number(prod.cal) || 100,
        mods: ['size', 'sugar'],
        soldOut: false
      });
      save(s, 'menu');
    },
    playChime,
    showToast,
    formatSAR
  };

  global.SabooqDemo = Store;
})(window);
