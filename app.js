// ==========================================================================
// MOBILE RESPONSIVE SIDEBAR DRAWER CONTROLLER
// ==========================================================================
function toggleMobileSidebar() {
  const sidebar = document.querySelector('.app-sidebar');
  const backdrop = document.getElementById('sidebarMobileBackdrop');
  const btn = document.getElementById('workspaceMobileToggleBtn');
  if (!sidebar) return;

  const isOpen = sidebar.classList.contains('mobile-open');
  if (isOpen) {
    closeMobileSidebar();
  } else {
    sidebar.classList.add('mobile-open');
    if (backdrop) backdrop.classList.add('active');
    if (btn) btn.classList.add('active');
  }
}

function closeMobileSidebar() {
  const sidebar = document.querySelector('.app-sidebar');
  const backdrop = document.getElementById('sidebarMobileBackdrop');
  const btn = document.getElementById('workspaceMobileToggleBtn');
  if (sidebar) sidebar.classList.remove('mobile-open');
  if (backdrop) backdrop.classList.remove('active');
  if (btn) btn.classList.remove('active');
}


// ==========================================================================
// ENTERPRISE XSS SANITIZATION UTILITIES
// ==========================================================================
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getDefaultBHKPackageData(bhkType, tierKey) {
  const tier = BHK_TIER_DEFINITIONS[tierKey] || BHK_TIER_DEFINITIONS.premium;
  const multiplier = tier.multiplier;
  const quoteId = `${bhkType}_${tierKey}`;

  let title = `${bhkType} ${tier.shortName} Package`;
  let desc = `${tier.materialsDesc}. Complete room-by-room architectural estimate.`;
  let sections = getBuiltinBHKSections(bhkType, multiplier, tierKey);

  let total = 0;
  sections.forEach(sec => {
    (sec.items || []).forEach(item => {
      total += (parseFloat(item.amount) || 0);
    });
  });

  return {
    id: quoteId,
    bhkType: bhkType,
    tierKey: tierKey,
    title: title,
    desc: desc,
    baseVal: `₹ ${(total / 100000).toFixed(2)} Lakhs`,
    sections: sections
  };
}

function getBuiltinBHKSections(bhkType, multiplier, tierKey) {
  const tier = BHK_TIER_DEFINITIONS[tierKey] || BHK_TIER_DEFINITIONS.premium;
  const matLaminate = tierKey === 'luxury' ? 'Natural Teak Veneer + PU Polish' : (tierKey === 'premium' ? 'Marine Ply + High-Gloss Acrylic' : 'Commercial Ply + 0.8mm Laminate');
  const matWardrobe = tierKey === 'luxury' ? 'Aluminium Profile Tinted Glass + Sensor LED' : (tierKey === 'premium' ? 'Marine Ply + Acrylic / Mirror Shutters' : 'Commercial Ply + Laminate');
  const matKitchen = tierKey === 'luxury' ? 'BWP Marine Ply + Anti-Fingerprint Acrylic + Blum Aventos' : (tierKey === 'premium' ? 'BWP Marine Ply + High-Gloss Acrylic + Tandem Drawers' : 'Commercial Ply + 1mm Laminate + SS Baskets');

  if (bhkType === '1BHK') {
    return [
      {
        code: '1.00',
        name: 'FOYER & ENTRANCE',
        items: [
          { sr: '1.01', name: 'Shoe Rack with Cushioned Seating', size: "3' x 1.2' x 3'", material: matLaminate, amount: Math.round(14000 * multiplier) },
          { sr: '1.02', name: 'Decorative Safety Door', size: "3.5' x 7'", material: tierKey === 'luxury' ? 'Teak Wood + CNC Brass Inlay' : 'Teak Frame + Laminate', amount: Math.round(24000 * multiplier) }
        ]
      },
      {
        code: '2.00',
        name: 'LIVING ROOM',
        items: [
          { sr: '2.01', name: 'TV Unit Drawer Box & Wall Panelling', size: "6' x 6'", material: matLaminate, amount: Math.round(32000 * multiplier) },
          { sr: '2.02', name: '3-Seater Comfort Sofa Set', size: '1 Set', material: tierKey === 'luxury' ? 'Genuine Leather / High Resilient Suede' : 'Premium Velvet / Fabric', amount: Math.round(38000 * multiplier) },
          { sr: '2.03', name: 'Designer Centre Table', size: '1 Pc', material: tierKey === 'luxury' ? 'Italian Marble Top' : 'Glass / Metal Top', amount: Math.round(8500 * multiplier) }
        ]
      },
      {
        code: '3.00',
        name: 'MODULAR KITCHEN',
        items: [
          { sr: '3.01', name: 'Under Counter Drawers & Base Units', size: '10 RFT', material: matKitchen, amount: Math.round(48000 * multiplier) },
          { sr: '3.02', name: 'Overhead Wall Cabinets & Loft', size: '10 RFT', material: matLaminate, amount: Math.round(28000 * multiplier) },
          { sr: '3.03', name: 'Tandem Soft-Close Drawers / Baskets', size: '6 Pcs', material: tierKey === 'luxury' ? 'Blum Antaro Soft-Close' : (tierKey === 'premium' ? 'Hettich / Hafele SS304' : 'SS Wire Baskets'), amount: Math.round(22000 * multiplier) }
        ]
      },
      {
        code: '4.00',
        name: 'MASTER BEDROOM',
        items: [
          { sr: '4.01', name: 'Queen Bed with Hydraulic Storage (5x6.5)', size: "5' x 6.5'", material: matLaminate, amount: Math.round(44000 * multiplier) },
          { sr: '4.02', name: 'Sliding Door Wardrobe with Loft', size: "6' x 9'", material: matWardrobe, amount: Math.round(78000 * multiplier) },
          { sr: '4.03', name: 'Vanity Mirror & Dressing Unit', size: "2' x 6'", material: matLaminate + ' + Saint-Gobain Mirror', amount: Math.round(14000 * multiplier) }
        ]
      },
      {
        code: '5.00',
        name: 'SERVICES, CEILING & PAINTING',
        items: [
          { sr: '5.01', name: 'Saint-Gobain Gypsum False Ceiling Work', size: '450 Sq.Ft', material: tierKey === 'luxury' ? 'Gypsum + Magnetic Track Lighting' : 'Gypboard with LED Channels', amount: Math.round(65000 * multiplier) },
          { sr: '5.02', name: 'Luxury Emulsion Painting & Accent Wall', size: '1 BHK Complete', material: tierKey === 'luxury' ? 'Asian Paints Royale Aspira & Stucco' : (tierKey === 'premium' ? 'Asian Paints Royale Luxury' : 'Asian Paints Tractor Emulsion'), amount: Math.round(95000 * multiplier) }
        ]
      }
    ];
  } else if (bhkType === '2BHK') {
    return [
      {
        code: '1.00',
        name: 'FOYER & ENTRANCE',
        items: [
          { sr: '1.01', name: 'Shoe Console with Storage & Seating', size: "4' x 1.3' x 3'", material: matLaminate, amount: Math.round(18000 * multiplier) },
          { sr: '1.02', name: 'Heavy Teak Frame Safety Door with CNC Grill', size: "3.5' x 7'", material: tierKey === 'luxury' ? 'Teak Wood + Brass CNC Inlay' : 'Teak Wood + CNC Jali', amount: Math.round(29000 * multiplier) }
        ]
      },
      {
        code: '2.00',
        name: 'LIVING & DINING',
        items: [
          { sr: '2.01', name: 'TV Unit with Louver Panelling & LED Profile', size: "8' x 8'", material: matLaminate, amount: Math.round(46000 * multiplier) },
          { sr: '2.02', name: 'L-Shape Sectional 5-Seater Sofa', size: '1 Set', material: tierKey === 'luxury' ? 'Genuine Suede Leather' : 'High-Density Foam + Suede Fabric', amount: Math.round(68000 * multiplier) },
          { sr: '2.03', name: 'Dining Table & 4 Cushioned Chairs', size: '1 Set', material: tierKey === 'luxury' ? 'Italian Statuario Marble Top' : 'Marble / Wooden Top', amount: Math.round(48000 * multiplier) },
          { sr: '2.04', name: 'Crockery Unit with Profile Glass Doors', size: "4' x 6.5'", material: 'Profile Glass + Profile Lights', amount: Math.round(32000 * multiplier) }
        ]
      },
      {
        code: '3.00',
        name: 'MODULAR KITCHEN',
        items: [
          { sr: '3.01', name: 'L-Shape Under Counter Storage Drawers', size: '14 RFT', material: matKitchen, amount: Math.round(62000 * multiplier) },
          { sr: '3.02', name: 'Overhead Wall Cabinets & Full Loft', size: '14 RFT', material: matLaminate, amount: Math.round(38000 * multiplier) },
          { sr: '3.03', name: 'Pantry Pull-Out & Soft Close Channels', size: '1 Unit', material: tierKey === 'luxury' ? 'Blum Tandembox / Hafele' : 'Hafele / Hettich Hardware', amount: Math.round(34000 * multiplier) }
        ]
      },
      {
        code: '4.00',
        name: 'MASTER BEDROOM',
        items: [
          { sr: '4.01', name: 'King Size Storage Bed with Cushioned Headrest', size: "6' x 6.5'", material: matLaminate, amount: Math.round(58000 * multiplier) },
          { sr: '4.02', name: 'Full Height 3-Door Sliding Wardrobe', size: "7' x 9'", material: matWardrobe, amount: Math.round(98000 * multiplier) },
          { sr: '4.03', name: 'Dressing Vanity & LED Backlit Mirror', size: "2.5' x 7'", material: matLaminate + ' + Touch Sensor Mirror', amount: Math.round(19000 * multiplier) }
        ]
      },
      {
        code: '5.00',
        name: 'BEDROOM 2 (KIDS / GUEST)',
        items: [
          { sr: '5.01', name: 'Queen Bed with Box Storage (5x6.5)', size: "5' x 6.5'", material: matLaminate, amount: Math.round(46000 * multiplier) },
          { sr: '5.02', name: 'Hinged Wardrobe with Loft Storage', size: "6' x 9'", material: matLaminate + ' + Soft-Close Hinges', amount: Math.round(82000 * multiplier) },
          { sr: '5.03', name: 'Study Desk with Overhead Bookshelf', size: "4' x 2'", material: 'HDMR + Laminate', amount: Math.round(24000 * multiplier) }
        ]
      },
      {
        code: '6.00',
        name: 'CEILING, ELECTRICAL & PAINTING',
        items: [
          { sr: '6.01', name: 'Designer Saint-Gobain False Ceiling', size: '850 Sq.Ft', material: tierKey === 'luxury' ? 'Gypsum + Magnetic Profile Track' : 'Gypsum Board + Cove Lighting Channels', amount: Math.round(125000 * multiplier) },
          { sr: '6.02', name: 'Royale Luxury Painting & Accent Walls', size: '2 BHK Complete', material: tierKey === 'luxury' ? 'Asian Paints Royale Aspira & Velvet' : 'Asian Paints Royale Luxury Emulsion', amount: Math.round(185000 * multiplier) }
        ]
      }
    ];
  } else if (bhkType === '3BHK') {
    return [
      {
        code: '1.00',
        name: 'ENTRANCE FOYER',
        items: [
          { sr: '1.01', name: 'Luxury Shoe Vault with Seat & CNC Jali', size: "5' x 1.3' x 3.5'", material: matLaminate + ' + CNC Backlit Jali', amount: Math.round(24000 * multiplier) },
          { sr: '1.02', name: 'Carved Teak Safety Door with Brass Fittings', size: "4' x 7.5'", material: tierKey === 'luxury' ? 'First Grade Burma Teak + PU Polish' : 'Teak Wood + PU Polish', amount: Math.round(38000 * multiplier) }
        ]
      },
      {
        code: '2.00',
        name: 'GRAND LIVING & DINING',
        items: [
          { sr: '2.01', name: 'Grand TV Wall with Italian Marble & Fluted Panelling', size: "10' x 9'", material: tierKey === 'luxury' ? 'Italian Statuario Marble + Smoked Veneer PU' : 'Italian Marble / Charcoal Fluted + PU', amount: Math.round(75000 * multiplier) },
          { sr: '2.02', name: 'Premium 6-Seater Sectional Sofa + Ottoman', size: '1 Set', material: 'High Density Foam + Suede Velvet', amount: Math.round(88000 * multiplier) },
          { sr: '2.03', name: '6-Seater Onyx / Italian Marble Dining Table Set', size: '1 Set', material: 'Italian Marble Top + Brass Metal Legs', amount: Math.round(72000 * multiplier) },
          { sr: '2.04', name: 'Crockery Credenza with Fluted Glass & Profile Lights', size: "5' x 7'", material: 'Tinted Profile Glass + LED Strips', amount: Math.round(45000 * multiplier) }
        ]
      },
      {
        code: '3.00',
        name: 'MODULAR KITCHEN & UTILITY',
        items: [
          { sr: '3.01', name: 'Gourmet Acrylic Modular Kitchen Under Counters', size: '18 RFT', material: matKitchen, amount: Math.round(85000 * multiplier) },
          { sr: '3.02', name: 'Overhead Cabinets with Hydraulic Lift-Ups & Loft', size: '18 RFT', material: 'Marine Ply + Profile Glass Shutters', amount: Math.round(52000 * multiplier) },
          { sr: '3.03', name: 'Tall Pantry Storage & Inbuilt Oven Appliance Box', size: '1 Unit', material: 'Hettich / Blum Tandem Pullouts', amount: Math.round(48000 * multiplier) },
          { sr: '3.04', name: 'Quartz Stone Countertop & Backsplash Cladding', size: '60 Sq.Ft', material: 'Kalinga Quartz Anti-Stain', amount: Math.round(42000 * multiplier) }
        ]
      },
      {
        code: '4.00',
        name: 'PRESIDENTIAL MASTER BEDROOM',
        items: [
          { sr: '4.01', name: 'King Bed with Hydraulic Lift & Acoustic Headboard', size: "6.5' x 6.5'", material: 'Heavy Marine Ply + Leatherette Panelling', amount: Math.round(78000 * multiplier) },
          { sr: '4.02', name: 'Full Height 4-Door Wardrobe with Tinted Glass', size: "8' x 9.5'", material: matWardrobe, amount: Math.round(135000 * multiplier) },
          { sr: '4.03', name: 'Vanity Dresser with LED Backlit Full Mirror', size: "3' x 7.5'", material: matLaminate + ' + Touch Sensor Mirror', amount: Math.round(28000 * multiplier) }
        ]
      },
      {
        code: '5.00',
        name: 'BEDROOM 2 (PARENTS / GUEST)',
        items: [
          { sr: '5.01', name: 'Queen Storage Bed with Cushioned Headrest', size: "5.5' x 6.5'", material: matLaminate, amount: Math.round(54000 * multiplier) },
          { sr: '5.02', name: 'Sliding Wardrobe with Full Loft Storage', size: "7' x 9'", material: matWardrobe, amount: Math.round(92000 * multiplier) },
          { sr: '5.03', name: 'Side Tables & Dressing Console', size: '2 Units', material: 'Laminate + Mirror', amount: Math.round(18000 * multiplier) }
        ]
      },
      {
        code: '6.00',
        name: 'BEDROOM 3 (KIDS / TEEN SUITE)',
        items: [
          { sr: '6.01', name: 'Queen Bed with Hydraulic Storage & Theme Accent', size: "5' x 6.5'", material: matLaminate, amount: Math.round(52000 * multiplier) },
          { sr: '6.02', name: 'Study Desk, Overhead Bookcase & Magnetic Board', size: "5' x 2.5'", material: 'HDMR + Duco Paint Finish', amount: Math.round(36000 * multiplier) },
          { sr: '6.03', name: 'Customized Wardrobe with Open Book Shelves', size: "6' x 9'", material: matWardrobe, amount: Math.round(84000 * multiplier) }
        ]
      },
      {
        code: '7.00',
        name: 'ARCHITECTURAL CEILINGS & FINISHES',
        items: [
          { sr: '7.01', name: 'Saint-Gobain Gypsum Designer Ceilings with Magnetic Tracks', size: '1350 Sq.Ft', material: tierKey === 'luxury' ? 'Gypsum + Magnetic Track Lighting System' : 'Gypboard + Magnetic Channel Profile', amount: Math.round(185000 * multiplier) },
          { sr: '7.02', name: 'Royale Aspira Luxury Painting & Texture Accent Walls', size: '3 BHK Complete', material: tierKey === 'luxury' ? 'Asian Paints Royale Aspira + Italian Stucco' : 'Asian Paints Royale Aspira / Velvet', amount: Math.round(265000 * multiplier) }
        ]
      }
    ];
  } else if (bhkType === '4BHK' || bhkType === 'Villa') {
    return [
      {
        code: '1.00',
        name: 'GRAND ENTRANCE FOYER',
        items: [
          { sr: '1.01', name: 'Grand Shoe Vault with Console & Louvered Panelling', size: "6' x 1.5' x 4'", material: matLaminate + ' + Brass Trim', amount: Math.round(34000 * multiplier) },
          { sr: '1.02', name: 'Double Safety Door with Biometric Lock & CNC Inlay', size: "4.5' x 8'", material: 'Burma Teak + CNC Brass Inlay', amount: Math.round(54000 * multiplier) }
        ]
      },
      {
        code: '2.00',
        name: 'DOUBLE-HEIGHT LIVING & DINING',
        items: [
          { sr: '2.01', name: 'Full Height Italian Marble TV Wall & Acoustic Panelling', size: "14' x 10'", material: 'Italian Marble Bookmatch + Charcoal Fluted', amount: Math.round(115000 * multiplier) },
          { sr: '2.02', name: 'Luxury 8-Seater Sectional Sofa + 2 Accent Recliners', size: '1 Set', material: 'Imported Fabric + High Resilient Foam', amount: Math.round(135000 * multiplier) },
          { sr: '2.03', name: '8-Seater Italian Statuario Marble Dining Table', size: '1 Set', material: 'Italian Marble + Custom Brass Frame', amount: Math.round(110000 * multiplier) },
          { sr: '2.04', name: 'Luxury Bar Counter & Wine Display with Rose Gold Trims', size: "7' x 8'", material: 'Tinted Profile Glass + Rose Gold Trim', amount: Math.round(85000 * multiplier) }
        ]
      },
      {
        code: '3.00',
        name: 'GOURMET ISLAND KITCHEN & PANTRY',
        items: [
          { sr: '3.01', name: 'Chef Island Counter with Breakfast Bar', size: "6' x 3.5'", material: 'BWP Marine Ply + Quartz Cladding', amount: Math.round(95000 * multiplier) },
          { sr: '3.02', name: 'Complete Anti-Fingerprint Acrylic Modular Under-Counters', size: '24 RFT', material: matKitchen, amount: Math.round(145000 * multiplier) },
          { sr: '3.03', name: 'Motorized Blum Overhead Lift-Up Cabinets & Loft', size: '24 RFT', material: 'Blum Aventos + Profile Glass', amount: Math.round(88000 * multiplier) },
          { sr: '3.04', name: 'Built-in Appliance Tower with Pantry Pull-Outs', size: '1 Unit', material: 'Hafele Dispensa Pantry System', amount: Math.round(68000 * multiplier) }
        ]
      },
      {
        code: '4.00',
        name: 'PRESIDENTIAL MASTER SUITE',
        items: [
          { sr: '4.01', name: 'Super King Bed with Leather Panelled Headboard (7x6.5)', size: "7' x 6.5'", material: 'Teak Wood Frame + Nappa Leather Panelling', amount: Math.round(115000 * multiplier) },
          { sr: '4.02', name: 'Walk-In Wardrobe Suite with Jewellery Island', size: "12' x 10'", material: matWardrobe, amount: Math.round(225000 * multiplier) },
          { sr: '4.03', name: 'Master TV Wall Panelling & Vanity Dressing', size: "10' x 8'", material: 'Veneer + PU Polish + Smart Mirror', amount: Math.round(58000 * multiplier) }
        ]
      },
      {
        code: '5.00',
        name: 'BEDROOM 2 (JUNIOR MASTER SUITE)',
        items: [
          { sr: '5.01', name: 'King Bed with Hydraulic Lift & Suede Headboard', size: "6.5' x 6.5'", material: matLaminate, amount: Math.round(75000 * multiplier) },
          { sr: '5.02', name: 'Sliding Wardrobe with Fluted Glass Shutters', size: "8' x 9.5'", material: matWardrobe, amount: Math.round(135000 * multiplier) },
          { sr: '5.03', name: 'Study Console & Wall Panelling', size: "6' x 2.5'", material: matLaminate, amount: Math.round(38000 * multiplier) }
        ]
      },
      {
        code: '6.00',
        name: 'BEDROOM 3 & 4 (GUEST & KIDS SUITES)',
        items: [
          { sr: '6.01', name: '2 Luxury Queen Beds with Box Storage', size: '2 Beds', material: matLaminate, amount: Math.round(110000 * multiplier) },
          { sr: '6.02', name: '2 Full-Height Sliding Wardrobes with Lofts', size: '2 Units', material: matWardrobe, amount: Math.round(175000 * multiplier) },
          { sr: '6.03', name: 'Kids Themed Study & Library Workstation', size: '1 Unit', material: 'HDMR + Duco Finish', amount: Math.round(55000 * multiplier) }
        ]
      },
      {
        code: '7.00',
        name: 'HOME THEATRE / MANDIR / CEILING & PAINT',
        items: [
          { sr: '7.01', name: 'Teak Wood Architectural Mandir with Brass Bell Inlay', size: "5' x 7'", material: 'First Grade Teak Wood + PU Polish', amount: Math.round(85000 * multiplier) },
          { sr: '7.02', name: 'Architectural False Ceilings with Magnetic Tracks', size: '2200 Sq.Ft', material: 'Saint-Gobain Gypsum + Magnetic Channels', amount: Math.round(285000 * multiplier) },
          { sr: '7.03', name: 'Royale Aspira Painting, Velvet Accents & Stucco', size: 'Complete Property', material: 'Asian Paints Royale Aspira + Stucco Luxury', amount: Math.round(395000 * multiplier) }
        ]
      }
    ];
  }

  return [];
}


// ==========================================================================
// 3 ARCHITECTURAL SPECIFICATION TIERS (STANDARD, PREMIUM, ULTRA LUXURY)
// ==========================================================================
const BHK_TIER_DEFINITIONS = {
  economy: {
    name: 'Economy / Standard (Laminate + MDF / Commercial Ply)',
    shortName: 'Standard Economy',
    multiplier: 0.85,
    badgeClass: 'badge-draft',
    materialsDesc: 'Commercial Grade Plywood + 0.8mm Laminate, Standard Hardware, Royale Emulsion',
    specs: {
      foyer: 'Commercial Ply + 0.8mm Matte Laminate Shoe Rack',
      living: 'HDMR TV Console + Laminate Wall Panelling, 3-Seater Comfort Fabric Sofa, Glass Top Centre Table',
      kitchen: 'Commercial Ply Base Cabinets with 1mm Laminate, SS304 Baskets, Overhead Cabinets',
      masterBed: 'Hydraulic Storage Bed in Commercial Ply + Headboard, 2-Door Sliding Laminate Wardrobe, Dressing Mirror',
      guestBed: 'Queen Bed in Ply + Laminate, Hinged 2-Door Wardrobe, Study Table',
      services: 'Standard Gypsum False Ceiling with LED Downlights + Asian Paints Royale Luxury Emulsion'
    }
  },
  premium: {
    name: 'Premium Commercial (Marine Ply + High-Gloss Acrylic)',
    shortName: 'Premium Commercial',
    multiplier: 1.20,
    badgeClass: 'badge-exec',
    materialsDesc: 'IS:710 Marine BWP Plywood + High-Gloss Anti-Scratch Acrylic, Soft-Close Tandem Drawers (Hettich/Hafele), Profile Glass',
    specs: {
      foyer: 'IS:710 Marine Ply + High-Gloss Acrylic Shoe Vault with Seating & Profile LED Lighting',
      living: 'Louver Fluted Panelling TV Wall with Profile Lights, L-Shape Sectional Suede Sofa, 4-Seater Marble Dining Table, Profile Glass Crockery',
      kitchen: 'IS:710 Marine BWP Plywood + High-Gloss Acrylic Shutters, Soft-Close Tandem Drawers (Hettich/Hafele), Hydraulic Overhead Lofts',
      masterBed: 'King Bed with Cushioned Headrest, Full-Height 3-Door Sliding Wardrobe with Tinted Mirror, Backlit Touch Sensor Dressing Vanity',
      guestBed: 'Queen Bed with Box Storage, Hinged Wardrobes with Soft-Close Channels, Study Desk & Bookshelf',
      services: 'Multi-Tier Saint-Gobain Gypsum Ceiling with Cove Lighting Channels + Asian Paints Royale Aspira Emulsion'
    }
  },
  luxury: {
    name: 'Ultra Luxury (PU Polish + Teak Veneer + Fluted + Statuario Marble)',
    shortName: 'Ultra Luxury Royal',
    multiplier: 1.85,
    badgeClass: 'badge-gold',
    materialsDesc: 'Heavy Marine Ply + Natural Teak Veneer + PU Polish + Charcoal Fluted Panels + Italian Statuario Marble + Blum Hardware',
    specs: {
      foyer: 'Teak Wood Frame + CNC Brass Inlay Safety Door + Natural Veneer & Statuario Console with Sensor Illumination',
      living: 'Full-Height Italian Statuario Marble Bookmatch TV Wall + Smoked Veneer PU Matt Polish, 6-Seater Italian Marble Dining Table + Brass Legs, Rose Gold Fluted Glass Bar & Crockery',
      kitchen: 'Island Kitchen with Breakfast Counter in Anti-Fingerprint Acrylic + Blum Aventos Lift-Ups + Built-in Appliance Tower + Quartz Countertop',
      masterBed: 'Presidential King Bed with Leatherette Headboard, Walk-In Dressing Suite with Aluminium Profile Glass & Jewellery Island, Veneer Panelling',
      guestBed: 'Custom Queen Beds in PU Polish + Floor-to-Ceiling Wardrobes with Sensor Strip LEDs + Custom Teak Mandir / Study Suite',
      services: 'Architectural Multi-Tier False Ceilings with Magnetic Track Lighting + Royale Aspira & Metallic Italian Stucco Finishes'
    }
  }
};

function updateSmartQuotePreview() {
  const tier = document.getElementById('smartBudgetTier').value || 'premium';
  const bhk = document.getElementById('smartBHKType').value || '3BHK';
  const def = BHK_TIER_DEFINITIONS[tier] || BHK_TIER_DEFINITIONS.premium;

  const titleEl = document.getElementById('smartTierPreviewTitle');
  const descEl = document.getElementById('smartTierPreviewDesc');

  if (titleEl) {
    titleEl.textContent = `⭐ ${def.name}`;
  }
  if (descEl) {
    descEl.textContent = `Includes: ${def.materialsDesc}. Configured for ${bhk} architectural layout.`;
  }
}

// Global active package customizer reference
let currentCustomizingPackage = null;

function openEditBHKPackageModal(bhkType, tierKey) {
  const packages = db.bhkPackages || DEFAULT_BHK_PACKAGES;
  const pkgKey = `${bhkType}_${tierKey}`;
  let pkg = packages.find(p => p.id === pkgKey);

  if (!pkg) {
    pkg = getDefaultBHKPackageData(bhkType, tierKey);
  }

  currentCustomizingPackage = JSON.parse(JSON.stringify(pkg));

  document.getElementById('bhkPackageKey').value = currentCustomizingPackage.id;
  document.getElementById('bhkPackageTier').value = tierKey;
  document.getElementById('bhkPackageTitle').value = currentCustomizingPackage.title;
  document.getElementById('bhkPackageTierBadge').value = (tierKey || 'premium').toUpperCase() + ' TIER';
  document.getElementById('bhkPackageDesc').value = currentCustomizingPackage.desc || '';
  document.getElementById('bhkCustomizerTitle').textContent = `✏️ CUSTOMIZE ${bhkType} (${tierKey.toUpperCase()}) TEMPLATE`;

  // Populate Package-Specific Scope of Work & Don'ts
  const elInc = document.getElementById('bhkPackageScopeInclusions');
  const elExc = document.getElementById('bhkPackageScopeExclusions');
  const defaultInc = (db.studioProfile && db.studioProfile.defaultScopeInclusions) || DEFAULT_SCOPE_INCLUSIONS;
  const defaultExc = (db.studioProfile && db.studioProfile.defaultScopeExclusions) || DEFAULT_SCOPE_EXCLUSIONS;
  if (elInc) elInc.value = currentCustomizingPackage.scopeInclusions || defaultInc;
  if (elExc) elExc.value = currentCustomizingPackage.scopeExclusions || defaultExc;

  renderBHKPackageSectionsEditor();
  document.getElementById('bhkPackageCustomizerModal').classList.add('active');
}

function closeBHKPackageModal() {
  const modal = document.getElementById('bhkPackageCustomizerModal');
  if (modal) modal.classList.remove('active');
  currentCustomizingPackage = null;
}

function renderBHKPackageSectionsEditor() {
  const container = document.getElementById('bhkPackageSectionsList');
  if (!container || !currentCustomizingPackage) return;

  if (!currentCustomizingPackage.sections || currentCustomizingPackage.sections.length === 0) {
    container.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No sections in this template. Click "+ Add Room Section" above!</div>';
    return;
  }

  container.innerHTML = currentCustomizingPackage.sections.map((sec, sIdx) => `
    <div style="background: var(--bg-primary); border: 1.5px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
        <div style="display: flex; align-items: center; gap: 0.5rem; flex: 1;">
          <span style="font-weight: 800; color: var(--accent-gold); font-size: 0.85rem;">#${sec.code || (sIdx + 1) + '.00'}</span>
          <input type="text" class="form-control" value="${sec.name}" onchange="updateBHKPackageSectionName(${sIdx}, this.value)" style="font-weight: 700; max-width: 320px;" placeholder="Room Section Name">
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button type="button" class="btn btn-outline-gold btn-xs" onclick="addItemToBHKPackageSection(${sIdx})">+ Add Item</button>
          <button type="button" class="btn btn-danger btn-xs" onclick="removeBHKPackageSection(${sIdx})">🗑️ Delete Room</button>
        </div>
      </div>

      <!-- Items Table -->
      <table class="app-data-table" style="font-size: 0.775rem;">
        <thead>
          <tr>
            <th style="width: 25%;">ITEM NAME</th>
            <th style="width: 20%;">DIMENSION / SIZE</th>
            <th style="width: 30%;">MATERIAL & FINISH</th>
            <th style="width: 15%;">AMOUNT (₹)</th>
            <th style="width: 10%;"></th>
          </tr>
        </thead>
        <tbody>
          ${(sec.items || []).map((item, iIdx) => `
            <tr>
              <td><input type="text" class="form-control" style="padding: 0.3rem 0.5rem; font-size: 0.775rem;" value="${item.name}" onchange="updateBHKPackageItem(${sIdx}, ${iIdx}, 'name', this.value)"></td>
              <td><input type="text" class="form-control" style="padding: 0.3rem 0.5rem; font-size: 0.775rem;" value="${item.size}" onchange="updateBHKPackageItem(${sIdx}, ${iIdx}, 'size', this.value)"></td>
              <td><input type="text" class="form-control" style="padding: 0.3rem 0.5rem; font-size: 0.775rem;" value="${item.material}" onchange="updateBHKPackageItem(${sIdx}, ${iIdx}, 'material', this.value)"></td>
              <td><input type="number" class="form-control" style="padding: 0.3rem 0.5rem; font-size: 0.775rem; font-weight: 700;" value="${item.amount}" onchange="updateBHKPackageItem(${sIdx}, ${iIdx}, 'amount', parseFloat(this.value)||0)"></td>
              <td style="text-align: center;"><button type="button" class="btn btn-danger btn-xs" onclick="removeItemFromBHKPackageSection(${sIdx}, ${iIdx})">✕</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `).join('');
}

function updateBHKPackageSectionName(sIdx, newName) {
  if (currentCustomizingPackage && currentCustomizingPackage.sections[sIdx]) {
    currentCustomizingPackage.sections[sIdx].name = newName;
  }
}

function updateBHKPackageItem(sIdx, iIdx, field, value) {
  if (currentCustomizingPackage && currentCustomizingPackage.sections[sIdx] && currentCustomizingPackage.sections[sIdx].items[iIdx]) {
    currentCustomizingPackage.sections[sIdx].items[iIdx][field] = value;
  }
}

function addCustomSectionToBHKPackage() {
  if (!currentCustomizingPackage) return;
  if (!currentCustomizingPackage.sections) currentCustomizingPackage.sections = [];
  const nextCode = (currentCustomizingPackage.sections.length + 1) + '.00';
  currentCustomizingPackage.sections.push({
    code: nextCode,
    name: 'NEW ROOM SECTION',
    items: [
      { sr: `${nextCode.slice(0,-3)}.01`, name: 'Custom Woodwork / Cabinetry', size: '1 Unit', material: 'Marine Ply + Laminate', amount: 25000 }
    ]
  });
  renderBHKPackageSectionsEditor();
}

function removeBHKPackageSection(sIdx) {
  if (!currentCustomizingPackage) return;
  currentCustomizingPackage.sections.splice(sIdx, 1);
  renderBHKPackageSectionsEditor();
}

function addItemToBHKPackageSection(sIdx) {
  if (!currentCustomizingPackage || !currentCustomizingPackage.sections[sIdx]) return;
  const sec = currentCustomizingPackage.sections[sIdx];
  if (!sec.items) sec.items = [];
  const srNum = `${(sIdx + 1)}.${sec.items.length < 9 ? '0' : ''}${sec.items.length + 1}`;
  sec.items.push({
    sr: srNum,
    name: 'New Custom Item',
    size: '1 Pc',
    material: 'As Per Design',
    amount: 15000
  });
  renderBHKPackageSectionsEditor();
}

function removeItemFromBHKPackageSection(sIdx, iIdx) {
  if (!currentCustomizingPackage || !currentCustomizingPackage.sections[sIdx]) return;
  currentCustomizingPackage.sections[sIdx].items.splice(iIdx, 1);
  renderBHKPackageSectionsEditor();
}

function saveBHKPackageTemplate(event) {
  if (event && event.preventDefault) event.preventDefault();
  if (!currentCustomizingPackage) return;

  currentCustomizingPackage.title = document.getElementById('bhkPackageTitle').value.trim();
  currentCustomizingPackage.desc = document.getElementById('bhkPackageDesc').value.trim();

  // Save package scope inclusions & exclusions
  const elInc = document.getElementById('bhkPackageScopeInclusions');
  const elExc = document.getElementById('bhkPackageScopeExclusions');
  if (elInc) currentCustomizingPackage.scopeInclusions = elInc.value.trim();
  if (elExc) currentCustomizingPackage.scopeExclusions = elExc.value.trim();

  // Calculate total estimated amount
  let total = 0;
  (currentCustomizingPackage.sections || []).forEach(sec => {
    (sec.items || []).forEach(item => {
      total += (parseFloat(item.amount) || 0);
    });
  });
  currentCustomizingPackage.baseVal = `₹ ${(total / 100000).toFixed(2)} Lakhs`;

  if (!db.bhkPackages) db.bhkPackages = [];
  const existingIdx = db.bhkPackages.findIndex(p => p.id === currentCustomizingPackage.id);
  if (existingIdx >= 0) {
    db.bhkPackages[existingIdx] = currentCustomizingPackage;
  } else {
    db.bhkPackages.push(currentCustomizingPackage);
  }

  // Ensure datastore synchronization
  if (db.currentUser && db.currentUser.email) {
    const userKey = db.currentUser.email.toLowerCase();
    if (!db.studioDatastores) db.studioDatastores = {};
    if (!db.studioDatastores[userKey]) db.studioDatastores[userKey] = {};
    db.studioDatastores[userKey].bhkPackages = db.bhkPackages;
  }

  saveDatabase();
  closeBHKPackageModal();
  renderTemplatesGrid();
  showToast('Package Saved', `✅ Custom template "${currentCustomizingPackage.title}" saved permanently! Whenever you select this package, your customized rooms & scope will be used.`, 'success');
}

function resetBHKPackageScopeToStudioDefaults() {
  const elInc = document.getElementById('bhkPackageScopeInclusions');
  const elExc = document.getElementById('bhkPackageScopeExclusions');
  const defaultInc = (db.studioProfile && db.studioProfile.defaultScopeInclusions) || DEFAULT_SCOPE_INCLUSIONS;
  const defaultExc = (db.studioProfile && db.studioProfile.defaultScopeExclusions) || DEFAULT_SCOPE_EXCLUSIONS;
  if (elInc) elInc.value = defaultInc;
  if (elExc) elExc.value = defaultExc;
  showToast('Defaults Loaded', 'Loaded studio master Scope of Work & Exclusions.', 'info');
}

function resetBHKPackageToDefault() {
  if (!currentCustomizingPackage) return;
  const parts = currentCustomizingPackage.id.split('_');
  const bhkType = parts[0];
  const tierKey = parts[1] || 'premium';

  showConfirm('Reset Template to Defaults', `Reset "${currentCustomizingPackage.title}" back to standard architectural factory defaults?`, () => {
    currentCustomizingPackage = getDefaultBHKPackageData(bhkType, tierKey);
    renderBHKPackageSectionsEditor();
    showToast('Defaults Restored', 'Template reloaded with standard architectural specifications.', 'info');
  }, '🔄');
}

// ==========================================================================
// ON-DEMAND SCRIPT LAZY-LOADER (SPEED BOOSTER: REDUCES INITIAL PAYLOAD BY 500KB+)
// ==========================================================================
function loadScriptOnDemand(src, callback) {
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) {
    if (typeof callback === 'function') callback();
    return;
  }
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.onload = () => {
    if (typeof callback === 'function') callback();
  };
  script.onerror = () => {
    console.error(`Failed to load on-demand script: ${src}`);
  };
  document.body.appendChild(script);
}

function ensureRazorpayLoaded(callback) {
  if (typeof Razorpay !== 'undefined') {
    if (typeof callback === 'function') callback();
    return;
  }
  loadScriptOnDemand('https://checkout.razorpay.com/v1/checkout.js', callback);
}

function ensureHtml2PdfLoaded(callback) {
  if (typeof html2pdf !== 'undefined') {
    if (typeof callback === 'function') callback();
    return;
  }
  loadScriptOnDemand('html2pdf.bundle.min.js', () => {
    if (typeof html2pdf !== 'undefined') {
      if (typeof callback === 'function') callback();
    } else {
      loadScriptOnDemand('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js', callback);
    }
  });
}

/**
 * INTERIOR AUTOMATE — NEXT-GEN STUDIO SAAS ENGINE & SUPER ADMIN SUITE
 * Platform: Interior Automate
 * Features: Public Landing Page, In-App Toasts & Custom Confirmations,
 * Payment Analytics, Full CRUD (Templates, Decor, Offers), Quotation Coupons,
 * Backup & Restore, and Automate AI Assistant.
 */

const STORAGE_KEY = 'INTERIOR_AUTOMATE_SAAS_V7_ACCURATE';

// Standard Milestone Payment Schedule
const DEFAULT_PAYMENT_TERMS = [
  { percent: 15, title: 'Booking Amount & Site Initiation' },
  { percent: 17, title: '3D Design Approval & Material Selection' },
  { percent: 18, title: 'POP / Gypsum Ceiling & Electrical Roughing' },
  { percent: 30, title: 'Kacha Furniture (Carpentry / Structure Framing)' },
  { percent: 15, title: 'Paint ne Pachala (Painting, Polishing & Fittings)' },
  { percent: 5, title: 'Handover & Final Site Possession' }
];



// ==========================================================================
// FREE TRIAL ENGINE (1 QUOTATION QUOTA & EXPIRATION)
// ==========================================================================
function openTrialModal() {
  document.getElementById('trialModal').classList.add('active');
}

function closeTrialModal() {
  document.getElementById('trialModal').classList.remove('active');
}

function openTrialExpiredModal() {
  document.getElementById('trialExpiredModal').classList.add('active');
}

function closeTrialExpiredModal() {
  document.getElementById('trialExpiredModal').classList.remove('active');
}

async function handleTrialSignup(event) {
  if (event && event.preventDefault) event.preventDefault();

  const studio = document.getElementById('trialStudioName').value.trim();
  const name = document.getElementById('trialOwnerName').value.trim();
  const email = document.getElementById('trialEmail').value.trim().toLowerCase();
  const phone = document.getElementById('trialPhone').value.trim();
  const password = document.getElementById('trialPassword').value.trim();

  if (!studio || !name || !email || !password) {
    showToast('Missing Details', 'Please fill in all required fields.', 'error');
    return;
  }

  // Server-side registration
  try {
    const res = await fetch('api.php?action=signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name,
        studio: studio,
        email: email,
        phone: phone,
        password: password,
        plan: 'Free Trial (1 Quote Included)',
        isTrial: true
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.token) {
        sessionStorage.setItem('AUTH_TOKEN', data.token);
        localStorage.setItem('AUTH_TOKEN', data.token);
      }
    }
  } catch (e) {}

  const trialUser = {
    name: name,
    studio: studio,
    email: email,
    phone: phone,
    password: password,
    plan: 'Free Trial (1 Quote Included)',
    role: 'designer',
    status: 'Active',
    isTrial: true,
    quotationsUsed: 0,
    quotationsLimit: 1
  };

  db.approvedUsers.push(trialUser);
  db.currentUser = trialUser;
  switchStudioDatastore(trialUser);
  saveDatabase();

  closeTrialModal();
  showPage('pageWorkspace');
  renderDashboard();
  renderLeadsCRM();
  renderQuotationsList();
  renderMilestoneTracker();

  showToast('Welcome to Your Free Trial! 🚀', 'Your 1-Quote Free Trial workspace is ready. Build your proposal now!', 'success');
}

function isUserTrial(user) {
  if (!user) return true;
  if (user.role === 'admin' || user.email === 'adminfenilpatel@gmail.com') return false;
  const email = (user.email || '').toLowerCase().trim();
  // Permanent Granvella & Demo accounts are paid Diamond Lifetime
  if (email === 'patelgrency99@gmail.com' || email === 'demo@interior.com') return false;
  if (user.isTrial === true || user.isTrial === 'true' || user.isTrial === 1) return true;
  const planStr = String(user.plan || '').toLowerCase();
  if (planStr.includes('trial') || planStr.includes('free') || !user.paymentId) {
    if (planStr.includes('diamond') || planStr.includes('platinum') || planStr.includes('gold') || planStr.includes('silver')) {
      return false;
    }
    return true;
  }
  return false;
}

function checkTrialQuota() {
  if (!db.currentUser) return true;

  // Check if explicitly a Free Trial user
  const isExplicitTrial = isUserTrial(db.currentUser);
  
  if (isExplicitTrial) {
    const quotesCount = (db.quotations && db.quotations.length) || 0;
    const quotesCreated = db.currentUser.quotesCreated || 0;
    const isExpired = db.currentUser.trialExpired === true || quotesCount >= 1 || quotesCreated >= 1;

    if (isExpired) {
      db.currentUser.trialExpired = true;
      db.currentUser.quotesCreated = Math.max(1, quotesCreated, quotesCount);
      
      if (db.approvedUsers && db.currentUser.email) {
        const u = db.approvedUsers.find(x => x.email && x.email.toLowerCase() === db.currentUser.email.toLowerCase());
        if (u) {
          u.trialExpired = true;
          u.quotesCreated = db.currentUser.quotesCreated;
        }
      }
      saveDatabase();
      openTrialExpiredModal();
      showToast('Free Trial Expired', '⚠️ તમારો ફ્રી ટ્રાયલ ક્વોટા (1 Quote) પૂરો થઈ ગયો છે! વધુ ક્વોટેશન માટે પ્લાન ખરીદો.', 'error');
      return false;
    }
  }

  // All paid users (Diamond, Gold, Platinum, Silver) have UNLIMITED access
  return true;
}

// ==========================================================================
// MULTI-TENANT STUDIO DATASTORE & ZERO-STATE INITIALIZER
// ==========================================================================
const DEFAULT_DEMO_LEADS = [
  {
    id: 'LEAD-001',
    name: 'GRENCY PATEL',
    phone: '',
    email: 'grency.patel@example.com',
    address: 'Shilaj, Ahmedabad, Flat3 11-12',
    scope: '3BHK Luxury Interior Work',
    stage: 'approved',
    date: '2026-07-19',
    quotationIds: ['GV-2026-089']
  },
  {
    id: 'LEAD-002',
    name: 'HARSH PANCHAL',
    phone: '+91 98250 11223',
    email: 'harsh.p@example.com',
    address: 'Bodakdev, Ahmedabad',
    scope: '4BHK Penthouse Renovation',
    stage: 'design',
    date: '2026-07-10',
    quotationIds: ['GV-2026-092']
  }
];

function switchStudioDatastore(user) {
  if (!db.studioDatastores) db.studioDatastores = {};

  const userKey = user && user.email ? user.email.toLowerCase() : 'demo';

  // Initialize store only if it has NEVER been created before
  if (!db.studioDatastores[userKey]) {
    db.studioDatastores[userKey] = {
      leads: [],
      quotations: [],
      studioProfile: {
        name: user.studio || 'My Interior Studio',
        tagline: user.tagline || 'ARCHITECTURAL INTERIOR DESIGN',
        owner: user.name || 'Studio Owner',
        phone: user.phone || '',
        email: user.email || '',
        address: user.address || user.city || 'Surat, Gujarat',
        city: user.city || 'Surat',
        gst: user.gst || '24AAAAA0000A1Z5',
        currency: '₹',
        logo: user.logo || '',
        signature: user.signature || ''
      }
    };
  }

  // Bind active workspace data directly to the user's isolated datastore
  const store = db.studioDatastores[userKey];
  db.leads = store.leads || [];
  db.quotations = store.quotations || [];
  db.studioProfile = store.studioProfile || { name: user.studio || 'Interior Studio' };
  db.studioProfile.plan = (user && user.plan) || (isUserTrial(user) ? 'Free Trial (1 Quote Included)' : '💎 Diamond Plan (₹ 1,00,000 / Lifetime)');
  if (!db.studioProfile.defaultScopeInclusions) db.studioProfile.defaultScopeInclusions = DEFAULT_SCOPE_INCLUSIONS;
  if (!db.studioProfile.defaultScopeExclusions) db.studioProfile.defaultScopeExclusions = DEFAULT_SCOPE_EXCLUSIONS;
    // Ensure all 15 pre-loaded BHK templates exist for every studio
  if (!store.bhkPackages || store.bhkPackages.length === 0) {
    store.bhkPackages = [];
    const bhkTypes = ['1BHK', '2BHK', '3BHK', '4BHK', 'Villa'];
    const tiers = ['economy', 'premium', 'luxury'];
    bhkTypes.forEach(b => {
      tiers.forEach(t => {
        store.bhkPackages.push(getDefaultBHKPackageData(b, t));
      });
    });
  }
  db.bhkPackages = store.bhkPackages;
  db.decorCatalog = store.decorCatalog || db.decorCatalog || [];
  db.materialsMatrix = store.materialsMatrix || db.materialsMatrix || [];
  if (store.offers && Array.isArray(store.offers) && store.offers.length > 0) {
    db.offers = store.offers;
  }

  // Persist bound state
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {}
  updateHeaderAndSidebar();
}

function resetCurrentWorkspaceToZero() {
  showConfirm('Reset Workspace to Zero', 'Are you sure you want to clear all leads, quotations, and reset this studio dashboard to 0?', () => {
    db.leads = [];
    db.quotations = [];
    saveDatabase();
    renderDashboard();
    renderLeadsCRM();
    renderQuotationsList();
    renderMilestoneTracker();
    showToast('Workspace Reset', 'All dashboard metrics and data reset to zero (0).', 'info');
  }, '🧹');
}


// ==========================================================================
// UNIVERSAL FORM VALIDATION UTILITIES
// ==========================================================================
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function validatePhone(phone) {
  const clean = phone.replace(/[^0-9]/g, '');
  return clean.length >= 10 && clean.length <= 13;
}

function markFieldInvalid(fieldId, errorMsg) {
  const el = document.getElementById(fieldId);
  if (el) {
    el.classList.add('is-invalid');
    el.focus();
    // Remove invalid class on input
    el.addEventListener('input', () => el.classList.remove('is-invalid'), { once: true });
  }
  showToast('Validation Error', errorMsg, 'error');
  return false;
}

function clearFieldValidation(fieldIds) {
  fieldIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('is-invalid');
  });
}


const DEFAULT_SCOPE_INCLUSIONS = `• 3D Architectural Photorealistic Concept Renders & Layout Drawings
• Complete Custom Joinery & Carpentry using IS:710 Marine Grade Plywood
• Premium 1mm High-Gloss & Textured Laminates on all External Facets
• False Ceiling Layout with Concealed LED Cove Grooves & Gypsum Plastering
• Asian Paints Royale Luxury Emulsion Paint finish on all interior walls
• Soft-Close Hydraulic Hinges & Telescopic Drawer Channels (Approved Brands)
• Dedicated On-Site Project Architect Supervision & Post-Completion Deep Cleaning`;

const DEFAULT_SCOPE_EXCLUSIONS = `• Major Structural Demolition, Column/Beam Chipping or RCC Alterations
• Loose Decorative Soft Furnishings (Curtains, Rugs, Loose Mattresses & Artifacts)
• Direct Electronic White Goods & Kitchen Appliances (TV, Refrigerator, Dishwasher, Chimney)
• Society NOC Approvals, Gas Pipeline Relocation & Government Meter Application Fees
• Any Civil Alterations, Balcony Extensions or Waterproofing outside the flat boundary`;


// ==========================================================================
// FAQ ACCORDION CONTROLLER
// ==========================================================================
function toggleFaqAccordion(cardEl) {
  if (!cardEl) return;
  cardEl.classList.toggle('active');
}

// ==========================================================================
// CONTACT US FORM & SUPER ADMIN INQUIRIES SYNC
// ==========================================================================
function handleContactFormSubmit(event) {
  event.preventDefault();

  const name = document.getElementById('contactName').value.trim();
  const studio = document.getElementById('contactStudio').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const phone = document.getElementById('contactPhone').value.trim();
  const city = document.getElementById('contactCity').value.trim();
  const requirement = document.getElementById('contactRequirement').value;
  const message = document.getElementById('contactMessage').value.trim();

  if (!name || name.length < 2) return markFieldInvalid('contactName', 'Please enter your full name.');
  if (!studio || studio.length < 2) return markFieldInvalid('contactStudio', 'Please enter your studio name.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return markFieldInvalid('contactEmail', 'Please enter a valid email address.');
  if (!phone || phone.replace(/\D/g, '').length < 10) return markFieldInvalid('contactPhone', 'Please enter a valid 10-digit mobile number.');
  if (!city || city.length < 2) return markFieldInvalid('contactCity', 'Please enter your city.');

  if (!db.contactInquiries) db.contactInquiries = [];

  const newInquiry = {
    id: `INQ-${Date.now().toString().slice(-4)}`,
    name,
    studio,
    email,
    phone,
    city,
    requirement,
    message: message || 'No custom message provided.',
    date: new Date().toISOString().split('T')[0],
    status: 'New'
  };

  db.contactInquiries.unshift(newInquiry);
  saveDatabase();

  // Reset Form
  event.target.reset();

  showToast(
    'Inquiry Received!',
    `✅ Thank you, ${name}! Your studio request for "${studio}" has been submitted. Our team will contact you on WhatsApp shortly.`,
    'success'
  );
}

function deleteContactInquiry(inqId) {
  showConfirm('Delete Contact Inquiry', 'Are you sure you want to remove this contact inquiry from the admin list?', () => {
    db.contactInquiries = db.contactInquiries.filter(i => i.id !== inqId);
    saveDatabase();
    renderAdminPanel();
    showToast('Inquiry Removed', 'Contact inquiry removed from list.', 'info');
  }, '🗑️');
}


// ==========================================================================
// MOBILE NAVBAR HAMBURGER MENU CONTROLLER
// ==========================================================================
function toggleMobileNavMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  if (btn && drawer) {
    btn.classList.toggle('active');
    drawer.classList.toggle('active');
  }
}

function closeMobileNavMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  if (btn && drawer) {
    btn.classList.remove('active');
    drawer.classList.remove('active');
  }
}

// Initial Database State
const DEFAULT_DB = {
  activePlan: 'Pro Studio',
  currentUser: null,
    footerSettings: {
    aboutText: 'The all-in-one AI operating system built for interior design studios, turnkey contractors, and architectural consultancies in India.',
    address: 'Shilaj & SG Highway, Ahmedabad, Gujarat',
    phone: '',
    email: 'support@interiorautomate.com',
    copyrightText: '© 2026 Interior Automate Platform. All rights reserved. Built with ❤️ for Architects & Interior Designers.',
    customLinks: [
      { label: '📷 Instagram Portfolio', url: 'https://instagram.com' },
      { label: '🎥 3D Project Walkthroughs', url: '#' },
      { label: '📄 Download Studio Brochure', url: '#' }
    ]
  },
  studioProfile: {
    name: 'GRANVELLA LIVING',
    tagline: 'INTERIOR DESIGN STUDIO',
    phone: '',
    email: 'contact@granvellaliving.com',
    address: 'Shilaj, Ahmedabad, Gujarat 380059',
    gst: '24AAAAA0000A1Z5',
    currency: '₹',
    logo: ''
  },
  signupRequests: [
    {
      id: 'REQ-101',
      name: 'Kavita Mehta',
      studio: 'Elysian Interior Spaces',
      email: 'kavita@elysian.in',
      phone: '+91 99887 66554',
      city: 'Surat, Gujarat',
      password: 'password123',
      date: '2026-08-19',
      status: 'Pending'
    },
    {
      id: 'REQ-102',
      name: 'Rajesh Varma',
      studio: 'Varma & Associates Interiors',
      email: 'rajesh@varmadesign.com',
      phone: '+91 98251 22334',
      city: 'Vadodara, Gujarat',
      password: 'password123',
      date: '2026-08-18',
      status: 'Pending'
    }
  ],
  approvedUsers: [
    {
      name: 'Grency Patel',
      studio: 'GRANVELLA LIVING',
      tagline: 'Thoughtfully Designed Interior Crafted Around Your Lifestyle,Comfort & Vision',
      email: 'patelgrency99@gmail.com',
      phone: '7861804525',
      address: 'Althan, Surat, Gujarat, India',
      city: 'Surat',
      currency: '₹',
      logo: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAQABAADASIAAhEBAxEB/8QAHgABAQEAAgIDAQAAAAAAAAAAAQACCAkHCgMEBgX/xABsEAACAQIEBQICBAYJCg4PBgcAARECIQMEBTEGBxJBUQhhCXETIjKBFBUWQpHRI1Jik5WhsbPTFxkzVXV2goW0wSQlNTc4RUdXZnKUo7LUGCYoQ1NWY2Vzg5Kkw9LwJzQ2RqLxZHR3hIalwv/EABsBAQEAAgMBAAAAAAAAAAAAAAABAgQFBgcD/8QAIREBAQACAgICAwEAAAAAAAAAAAECEQMEBSESMRRB4XH/2gAMAwEAAhEDEQA/AO1AokYvBU7wAg05FuC6kBlbmnsZ7yLadgAVsTjsSUgTZLckltBNNAMryTjcylI1eQFOUZJOSApQ0k0kiTgCq3Ad9i6WAKsW5HpBqAAhTgpUyAySfkJXgG7gNQDFpACKJsydjXUgM9KRqkJTJK8oDRg01JkBp3J32La7JOJACGJuGzAZc3Kom02Slu4AMvsmL8IlZAZW5qV5MjF4AnfYFZ3NJQUICleSbUA0AC9kXYCAlsQ28FEXACFuSSkAW5dydhhgTbYQ/A9LECVtzL3GrcreAGV5JNPZmRUTYDRlpyVUp2KWAonZEnJPYAkqXKuTcwAGpS7lK8mXdFuBoKtwmGM2l7gK2CCVVrk6ltDuBJ3iBqaSBOBswMotx6Q+zdgaewKV2GUybgAc9wFuQAnsNIEA1ARAUSPQldD2BNyAEKpvcZSAzDVx6mV27tQAEqmPU/ACnAE0/AGtwaYAnDualeQ6fJVWAZXkTNMNbDKQE9jItpoAI0tghrYk4UMAlTuabUBZ+QdnAEaWxkVdAS3ZTK2AVE2QEtxexnv9xpKwB+aBqYsZAilMhhPYAItnBAKtdmglBLA0EryG6BWQGpT7iYVkaT7AJl7mjLtUAQ/BPcW0SUgVO5VLcUoKrYAbvIKzk00oBKWBNyBqEYqcOEBrp9y6fcewSwLp9xSgkTnsATDZNzaCasS3AkiqXcXa4VAH7ryS8ikogEAtyAxeBhAZ7mgahl9bswF2BuSTmzGEAJSDsaiAe4ArkStsQCrqAdimBV3cAqurES+q7k94AjS2MzBpOQJuOxmm4vcFbYDVWxn7ylsUk9wFbE9gVnC2JtgApwBAaV3JNwCd4J3sgHp9ydnIJuRq2AOr2Lq9iSkYQBM2gmo7hsxlgApSHdDKQALc9gGLSBJSX2QmBV9wB3FMYQNQAtoOr2AgFy+xdPuNOwNuQLp9yiPck3JoDLAatwe0gKcDujIpvZAXT7k1BOV3CZAiUqpKCNAHTeZLpvuLcBLAXSUQglxJSwJKRSgzMDLAW47A11AKqTsBXV4JuTRh7gKUg7FLRAPT7gMsAIiNJKABPtAuwJXZoDPV7E3JNQAFfyKUklLHZWAIvBNQF+wue4CtgmZRSySe4ArGk57E0oMzAGzMS2UsUu4A1Hck4JObMWvABT3Fqe5JQU3gA7k6ZcyXf7xfsANQKUA57lLA0ZSh3KWG7kCdMXkU49wlsob2AncjSVrmQJ2IhSkAI0l5BJSwBWFuRhAlcAm0ClPcmoZNtKwAScEtzUIA6vYn5FpGfYCNbIyKc2YDIVMYBpAFyuhhom0wCX5IoJJsBT7NC1bYJaGUBm4qrtBVAncCc9yurwMy77C3NkBmG7ml7hdFLA0YTUmk1Eth0rcBYX9zRmrsBRNwuu5pW3MvcDTaV7B1TsZe1jVKS+YCrdyt7BVuCuBQ/BpLuIKe4BVBKCq3QMCe4pp7oCXuA99pJu3gZpQO+wAthS3sENGwMq26Cb+BbTCJA0oMvcYYO24EV32/iFKLsZQGYfg0oKUZmXYCFtvsC3NVbAZNJryZJJTLA1CKF4KUIGajPc077BEAT3K5Gm1AAtxtFgpXckmBX9w+ZqysZd2BLcmoFbjUgKnYy9xTSCpzsAtXsiv7jKBtMAIiA0o9gj6wLc1KAKgie4tzsW3zABmbFbuD3AojuRRIwwAqt7E7C0oAl7k4lQC2JbgL3AXuADf3C5qUT2AyRInsBqF4BwMg05AkpKP3RJO4AatG5mfciSkB3TBJ+GaiClACcboZXkzVfYYYDbsZuKtcZQAvcZvEA2mC3AXJbboZQNyAr5FKKZBpyAuIsS2CGVO4EvcnuTTYAUDtYU7E2oAz3IjVOwBZ22AnuQCom5P2AgKX5IX9koYAQwwdtwNLYJc7fxAn4NSu4A/+MVO4FLWwDVuKiOxmW1clsBq0WgzL8ik0rgAw33CGhTgZQGekVuTckk5AXsDmPvFqQqdgGH5Cqy2LqYNyApd5FuLQZIC3YtQtwFtsCS8hVZ2QyyTbYAMRcYRQkANyS2FqTMT8gJXXSa2hAqUtpGJAIacyMyTuSUAHT7gabgy09wIadx6UXSgB7k7WRO1kAGk5JuCiAlsC+0DUDLRS32Aun3JqO5dTF3AyKcA9yAW5CX5IgJKTUe5dKBqAKYsDuKfYYUyANz2JKRexlOAF2sFNh3dx6UBlbmqthBqQMilPcIYy1YC6fcuqHEF1MG2+wCnBfauERuSbTgCInuS3A0rCDnsU+AJqe5k2DS3ANrjugT7FMNgXT7lbwLsjIC1HcBluxNfpAkpB2FNold3Aun3JqDQPYDItyApSBdPuURbcpasVW4BMdjU2kynAywGE7wTTfcJaLqYE1CD7h6mTcgBELUQBLcWpBKN9xbgASkKpp7CnA7q4E1eSbgmDcgXV7A7ilIOzAiT6UMKJCJsBqbSZV+4uygzHuwNNQvJOqLQCsMTdgU2gkpAaQB2IYbqZdKACIgFOBTkE4QJ9wNO4dPuXV5FvwAJwDuQpJoCXjyXT7hsx6mBNQScFvuTUABDCDYAm8QPaRV2TtYAmUabgzsLvsBdXsMzFjLXkVf7gBqGRpruZAen3JqCTbYsDIpSUrsUvuBTNoLp9wHqYF0+4Owy4CZuAxaZFOexdgUTZgaM1I0FWwGSGz2ZK24AXUlZo1KB7gNvBQvBJ2KV5AKhlLsQVLuBS/JJuQ9zSsrgT2MjVeI8jKVmBk12KYCGA3aByu4CnAAUvyalFKAFLQpPuzL3IDRQvAO+wdK7gPUnYIavIpOTQGDVOxNLfwHUwGF4J7BUm1YPmBCtiULuTSquAwvBQvAdKNAREDYA9yTc7itiewA0/NgFbi6kBkm3G5J9VyApfkVuUMANhCCGKcWYBCe3YXsUpme8ARDDCIAVuMLwEMoauAvYwt2blA77AEvyTb8kM7AExcHMp+TbagzEgLFJRsSUAqVMgE9O9yv8AaFbi77ASvuDs7ClANOQHsST7suwLcCqAW5JNIAIWnuAERRJQn3AiFUwyhgCUj0sptAQBpIoMjSnMgBDKmRlAC2NBKB7gaMvYofgvrPsAEMRdklN2ASyNPYyAq+4tKDJATTasaexLYkrAZFJvZhDQ09wFbXKHO4PcVsBircexp7GZTAiKExjwAEK3GrYASkrq0jKB3dgGLBEXYdxcNQAdU7Glfczd2NK24CZW4PcZcQ0AgmtnuVO5oDERY0klsUoyBsjA0gVQpKNiexSoAnsZljsoQQA0pbwMIw02xWwE9iSlEKVKcyAQ13I1M7GQGULhXMmm5sgBzvJVEk0xqAkkkTurB1eRW1gBqANNw4KE7gCsncB6b7i9gBWRTf2CZICqvsambAqUMJAENFK7i1JdKAG5RS9gdmS3AnYUpGE+4bbAXSy6WKciBlpoDTuDXgCTgHdil5B2YGzKlspbsW10AvYykxbkkpATLUGzO7uAGqdgdKtcm42AW0i6iibmQFPyW+wDSAqyEKnAdTiQGErmUpYqpvZCnIA0lsAu7JqAJtBMC6UCcAaXV3B7gnBqJuBke09wGlvYCVXkne5NhNoAZRS3YlSgAWoKkm5ABe4RApLyMJgZFOB6UXSgK7VjP1l3NJQUIDI07j0oNroBTknKBOCbkCmbE00C3NPYDJEQGlsZGWTUAEtbGoSBR3CXMtAapbalmW2xdXgAHpYpRIdT8IU5Ay7DKFpMywJ2L3J7waSsBkthheSaUbgCdTua6kZVrC1AE3JJpIBSlAUpyG5Pc1ZXkAhwENGpkmpAFUoHqRmIsW4C3NkimLeRSSDpV3IAMokpuTSAZTsHSkGw/aArJk2/zS6fcFvAD7hLYp9hakASkLqpxsO2wO4FvLGLSSldgm8gNPcqgTgm2/ACmvAw2r7mR6mBQ0D6p3HqYNyBX7k7DFrbi6ZAFuNkUJE+wFurB0strIU5AyaUOwJim52sAOnwDsbBpMDJJSMLyCcMBc0kk3cp9kXUwLpZJNMupkm2wFuAbb2FqQahALSgKQh+Ch+ANNSEtWAgGWTqTsA9MXABSTJR3JgUtDKYUryhSjuBNwTdyqBbgT3FJFCMwBpqLozMi3FgAU+3cfmCUXDcDSc7E3BlWYvYClgRQ/AEV3aTVotBkBVL7ilBTZWMvcBbcgUPwLpvKAJbFJMIfg0tgBuLIWkD3La24AUwLjsAE3O5rpTWxkgNdKShBdEtw7gUvcpbIpQDLA1b2Bx2AkpJuLICdlIEMsFMTBAL7AQ9gKWSSYIVZATSQQ3sLc9g7gW24y7DYrAT2CWaC3sASxQOJsEPwAywls04jsZAiIoYEMsFuas/AAlJNQyagAI01aTMPwLc9gA0rq4KJuNgLpXgGo2J7gBq7QJNAUPwAqpMGaUR2K3sBlKXcpcxJq3sFUAEyW4pSSVwApbGPYbewAlJNxZE/YAIjSSjYnEAZpXg1dIz3QvsAFTdSRp7AEzuCbloaSa9gKWUsEnIxfYAKYNQit7AEsUluEW2LqjsBLcVUm4MwyA1CYPcJaewu7ApZLcIfgoYC1A07GSAnuXzIofgClPYij2LpncCp+0KbkI8FD8AVTa2ZUt1b9hSvsNuwFCZRAVbk9kBNKCTGI7lb2AG2mUsXdGelPcCKG9hheRlLYAhpOQFuQA1CgJpQQyAfrbp2JuUVO4vYEUlVKVgfmSV+4ApZJNOTSUBVOwB3NNzZGRVrgHS5NNWgOr2Lq9gGUimTIpwBPck0gdyA1KJtGRi0yACnBLcWpApkGnIpQDbXYAIlcen3Ak0hv2BqCTjsBJNK4GzMXiQJt2gHcWo7klICmilGRW4C57Ep7kw6n3QE3Nhb7BPeCbvIBD2GGU3kUwMpQ7luxib7A7MBhgLc9gAhinuC39h6fcAIhSkAGGXT7knHYBlRBkt2LUdwAU0gIBTuTu7ATcO1wJporIW5QfcApqCbloom5dPuAt9jMQa2QNyAGkwS9yThgBQ0KanYqtvvADS2BfKRmFsBncluKXvuXT7gCctyalIukOn3AZRkhiLgESMMU14gHVGykChgTludh6fcCThjKDp9y6fcCe5QwdjS2AG0ttwuyauSbWykDStYpgJvJNyAtrYIYumXMiAJQD3FuCanuBmau38pKXuPT7grAUQQu/3AgI1KMuykgFNbCwn2JuQFbFKDq9g7gabmyJKDMwx6vYDRh7mzD3AZYDF4JqACJFJplSaAOpe5ltt+wuPAARKHuK9yaUWABlzC2AlYDUpuAbvBJXkWpAk0tilA1AANVVrFe0feULyUxbcCaYD1exRN5AJfcokoYpwAq25l7i3IAMMWvAgBmIIXf7iSkBlQFuwQ+6FbgSUXZNpq3kXsDXSvvBAScEtxewF1MYm5kpYGulE7IzL8lLAri1ACtgKETSSNEBlKSagSa7gZFtwUrwSpAqfIqe5FUBNwEsCAth6mLSgEpQA3Ipd3sTUAAywq3FdyQBAp9iTTm2xPcBhGdil+SibAaTlk1JmGu5S/IGulA1BdQAQpANIE20w3dxe4bALSSBR3JVSiAW+yKl9jPc07OwD0okoMy/JS/IGzDszVIPcAFtsCAUpFKDJS/IC48grbET2Au8kMSg6H5AZaKWHQ/JLcDT2MmwheAMx7kL3ABpuLSe4OzsS3AbKwNyF5F7gSb2F2RkpYGk5JuDJpX3AyVVTJ7iru4ElI07GZc7lLncDTSZS1uDbkNwGW9ilrcCAnc1MJEkoKPcAcMqdydPuENdwJ/agnZkQGk5JuCp2EDMyXUyqFJQAS3YmkkMXJ7ACvINJbEQFDaIpZAQtQKpgKgAiNQmgCyUICsrRcgHqYwncyUvyA+5b2ZJSoJuLAPSi2My/ItuNwGEUJXMy/JSwFuQnsNItKNgMs10oyKbkB2JuCexmG3uBrdXMi5VpBbgRGoXgoXgDJpbFC8FD8gDbYGoXgHsA9KMuzGXAU33AepgrOSFbgMW+YbWQvzOxlubgLbZLcYUGHsBuzKrYqSq2BE2Dl9havJNwAQyhj1IupAEMDW6BpoAFPsSUl0sCVVOyYtzZAqYFRugMw0KcWKp9g7yBJOZYwybkupQAJpOWbMKGKYFVuBqzC3gChldDKYN9gBuSIgGWyVtyTgm5Am5JOAm8E7AalE2oMjEbgTdgFx2CPcCNNp2kIvBdLAqd47C1IbXYppgZi8DDRfnCwKUDTkoi5TOwBEELnuAEaVlcytzVWwA3OxQySNAEqIMk9y7wBQ2MMUoJuACGUMepE3AAqfJNtdhTkKgKG7jNoBNJAruQNRaAVtx6kDcgTcsH9W6JXKq9gIiVkTUKQIiSbJ2AYZLcpUQCswNTAPyTvt2DtAEalGfuFbgENOSNVbGQIokbd0SYErO4yga7gAvcU0ZFKQF7GTT2MgUNkap2B3YANO4CnAFUSagm5JJwAtoyPSyiLgUMIg1MA3IARKzkgCpt9hhLYkpFqAKGGzFNJAwNSgqBWY77ASaQPcmoIBVXkpScgSjuBqU04CGUrsSaSAUoJ7FKBtNAESMMqTQGIgYZNj1IASaYpp7BM7DKQE57Im1BdSB0uAAiW0FEgRqVBkgFJwSTTBNzc1PcCbgy7i3IRaQFQth2cmVuaakAbkBhkk2BQyScjKVilMBMxCFuCq2BEzMdxTci47gCS7gxcdgA0tiewSy+t3YEnBdTAgNAr2BNwKu5WwF7D0oo7iBlqANRJlbgaSgKgbcxJTIETsiFptAGwq7Dc0lAA1AQxq3F2VgLpQNQUsJbAr9i2V9xTgHDAhbbJpJKAAUpBqHuNO4wmBlOBdTTJ7i0mANyBQ1di47ASam5TclSt4Ky7AL2MpwMsAHe7B2ZS0QFtcW5QwvANQgJOC6mSUjCAz3FK8vcu4td+6Am4gGT7AAqlA3IywAk4FuQZpJQBkthe4dwFqEBsIQAroDWzgGgBqUSsahA0kBSDuUNqUSmLgRESApgihruQDPsipT3YpIk1sBNSXSibgJYD0oISZSw3aA1VsZNVbGQI0oS3BJsAGW1cBTmzJpIALYUkye4ALUAM+QA0moMynsQD1Mm2yS3ACmRSkUkUQBm8xBC3DBbgS6luLcjEgoACFK1xhIC6UG2xOrwEyBNyREApSHeCfUnZ2ICv2FK1wmBbcSARfcldkV+wGkoJuA+st2Su7gF/BK7GptbDCAulA1BoITAyruDT2KF4JOQM3VzTdvmTjuZbukgKYWxbiwAYv7C42kyrW7DFL7ATSixndGoSstgaiyAtrmk5Mip7ALXfwHV4D615YpKAA1CRQhAjE/Vt5HdtMmklCBC1KgHaxNoAI0mo3Rkop7gbMt9hlGXdyBEQpwAGm1G4SvBdIARqF4CHNwFbCDcA2gFw0ZhPcicAMJKExWxkU4AXsHYm00AERE7sDUryDu9wW5prwAR4uAuUF4kCIYYAKcCmZSkmoA1K8me5JSVSc2A1VsZK/cgI12BJsO4FDI09jKUgRpbBtZlu7ASmRd9jMsU4ACFuQUdwGkXsZYzaAAO4pSXS5vsBqV5MtwW1kW++4Gk09yleQagkpAZXkGgdhUvcCW4t+CewJwANQaWwNyDbWwGnsZNdSYNp9gCH4IVV5B3YEtymKiFpoCbkvzWBRU7LYDSajczDFUuClgBEhU1ABdK3ktiAiK3crdgIin2IDQmaXApyBNXkzMmm4Mw4lgbMRe4yyu7ADUPc0mo3DpYOwD3B/aIndyBd0aTUbmUpJqANSvIKlTKYO1yptuBp7GVMsW5KkAh+CNNpGe9gKGNJS19oU5ATLTnY0DcAZibD0pEtymbIDPdiPSy6WAQ/BQ/Bon7AZIYbLpcgNouChWJpk00Au+xkadystwLqhBD8E/Ym2wJXFqAVmaswMmk1ANQwAjSagyr7bC1AEtjRiLSap2AOhTIyiVSZl3YDUApSDsArZkk5FbFPYCZl7M1PYKkBdPuBp7GQIhUdxhAEWmQVzT2MgPT7klIpyDtsBNQaMS2MsCb7ErPzIFIGmpMu1tzS2DoSuACvkBAaaDp9xTlF9YDKuPT7k1F0UsC6fcmmKck2kBlbmihbk1IBU9idkXSvcn4Aqap7E2vAK2xARXb2JKRpmHIClHcmu5bE9gB+QJtwCcga6W7yXT7j+aCbkAaae407i1JmWmA/auWzCWiAiH6vkPfsAtQSU9wmRlgHeBajuEOZkZbswJOAct+BagIbYES3IYlATaZJT3CGhTgC6fcHM2Yt+Ci0gXV7ASuyYClJdPuEtDLAFYUpD5iomwAQpSPSgBLvIu4dS2RSwJqCTgJkgFNtk1BS0DdwFe5SlsBATuREBERAK+RdJKpKzKWBNR3JblM7sKrbMBe5TaApUq5OzAhTgDXSgJOQe5NQADC8k1HcBlgScE3IEBO6giUNwQClJNR3CYGZQElK3LuCbgluBpruCcC7l0oCmwNz2B2qt4NQgBblHS5ApbAer2GTJqJUMC9w6vYpewAPV7F1ewdiQGpQNz2AgFLvJMpYTIEREtwKLCnBVLuEAaibyZJNruQDELcmrblLdmL2AF5n7hWwKYKWrASphbklJJtq4TAGo9ygEylgTfaASbqTkiA1EXBuVt3FAwCX5FdyhgAd2MsaQ/ObApfkhi8i2oAyaJNFKAErsDZhOLsCIW5QAUspfkihxIERSiAob2YuqFAF7AUshpupZoDAyu6kqtxTUADCX5FtMnHYAl+SIU0gAVsMoyBpqdrEk1uzKcDdgTbkXsHswYFbuipUNsU4J32AnvADLSCbyBS/JGpRlKWBETUEBqF4B7WJttQAE3HYFsMSaXgDMshceQAVfcXtBmJHpncCVPuBNql2J7ARFRZ3FuQAm2MMAIiFOAAjUyDQC0o2M7bEVnuApwKuZjwUdwHpW4qIKVBkDTUhEOBTQNywK1PvIEQEK2ZU7lVuAEUNEtwJDSrtsXfYtkAVJeAWwvcANQvAVJRsMoKnMQAbbGlsZKO4GoRT2MiqvIErzILcW5AB7jC8GRW4A9yJ7mqdgJJRsDibFN4asYW4GhcSgIDULwZe5PaBpUK4BL8lL8mpQNyAdLd5J1QoFNIHuBpxALcHKcQUNAaheCj3BR3KPADaOxkenuS3ACFuQAqdxajuBptQBkiFuwATJJxBptAFN1cqiW4zAGSp3FuWAGoRVbE2oMgREtzUoDO2wpp9hTT2JxVYCaUbGRbhQyhgBqF4LsUJXAnsFXcXfYIgBmUzJqOxRGwBSTTbKWuxKptwBQ/IGm4CZsBJSDUGkoCrcCVSMvYRW4BNiFruAESbW5EAuOyAldi1AFNoGlQjJpMAm9h6kZIDVneAibhNxbfYCSkHYk2thSbdwJKQdjSUE0mAJSTa8FMA0/uAhTgCAt2as1ZAktxiEwCGy2lFLQAT+yS2LvJAQpwBALcgKcA7gREQDSTtUESPT5AHe4SjULaS6F7gVItwDXgoXcCbSvAOxO5O4AnIglAgKaSAldwTAiIUpAadiakNrIAIjXSi6UAJ2gptBKO4P2AvuLcZ9kCuwFqAi0mulA7WAI8C00NKj7zLswGncm/rAXeQGp9gNRNzICtxbRkUpABhlF4GUgDpZNQSbbFqQMxaRm0F7A7MCIhSkCTXcGLUABFuMKJABagadjKjuMxsBNNsreCdTSkAIaQFOAJoptBdTACIhST+4ChgabixQncAT87k3IEBRJS4sRd5AbxdhFpNdpMu4Cmu4P2IgImoKKvBNyBRJpLyZTgm5AdmBDbyAJwxq7A1JAKUg7bl3kncC3I07IzuBESfsKuwCm1iThi4RNyBNpj1IEpB2YGupA2mgIBTgm7SBN2YGvreQTbYtqNzIDUHS90Xc0mo3AzHkie5Q/AF9ZbspkUvI0qLAZInuSancClsXC7DK8g9wB+xCrXEDPyFLyT3KkBhBs7E3F0G9wJ7kRALSTFLv3MkBqEglgtxewFLKWBARS9ihkBEQrcAbaVhbRPeRbUbgZFKTL7GuyAnuFN3cofggNQgagCAiJJ3sQEMWkWzMPwApwO5kluApXYvYpXknsASwd9yICNQjNO5OldmBqECUmelo2moAPqp7BuxdnKGUBQiiNibUGYT3ApkiiNhheQFuFIdaGV5MdwHpbuKpYEBqEUIpXknsAmat57BDNU7AEvsSpc3JpzsStbsAdy7it2VTU7gaMLcU/BNJdwJpIJgiA0vJQjJpNRuBNRdBLAgNK9we4KqGalAZKYNmJbewFMlDZLz4KZAZewGuxkBST3JpLYqSdKquBJTZgURYgIhW4tT3AyaSRl2LbbuBppQSRlF3A1CYS0BAW5Q1uK3J7ABpJQZNJqAEIQNd5JbgTUALvsKtuASi3uiW7GzAzKW4uOwNJOZIDSSgoRk1NgCLwTUE3IARpJGRfYBexk1KKV5AEkT3hbmjDakC3IaRq2AzMERQwKm7uahFsrk3CtcChA0oJy7g04YDDAZm0AneIkCSknYZjsDbbAjXUjI9PuA9SLqQQvIMC3ZrpKJVrEBl23IemX9onYCSnfYWv4gTjsF/IERBN4ASIlcBSaY1bE7A3IEnaAFKS6fcAHpYD1ewFEFU5L7RdPuASy3Hp9wVgJqCager2C/cC+exEQENIdpkdl8wNGKnL2ZqnYKml2AkpJqCm0ABS+xEQFTe7NNwZVlBX8gRJSQQ5mQHZmupGSAmSu4FW7CrrwBl23IWps2AGupGRSkun3ACJ2ICFKQhs19kC23M7i3IALTQJSMzYvs3AVawNdybkyk5luQF32FNzcCA07ozLpsKl9y23uBdRQ33Ak2gIGpEUpAKbF8ydh6fcAJ2UkxTtDQA3K2ZLYU0uwARW7i0vIICt2IYn2B2A02ZKJauMe4AREBLcXS25KLTIKU5kB6WDlODU+xRPsBm/ciiLEBRJJ3hExn2AoYGlsES2AFbuLUABW7DbwSXuCu4AW00BOzFKQCexCkkxhAEoZmwNArAaSgPtXRbjHhwBkWmrgyv5Ardyt2IUpAptALqVmTsNTAImBdkgVhbkCTgmu5JSDT8gLUbbArmnsDTs0AqyuUJ3Bu0EnHYANWdjI9PuBOJhCrIFTDmTQGZ3kE4uLXeSS7gaCrYofkKvsghhFCTkLrySc7gTVTJtpGgt7AZe5ptQTV1YrewGSGrdQKj2AJZPq7jb2LcDMtbCwe8QL9gAie1iXYCSau9ilfmi7lTHsAq+4fVQuIsZuAyySlgV0BqIBtyKflg9wAiKYAaRewJk3cClgatBkBp3KrcLml7gZI1C8GdtwLYZXcCAZ8AvrbkS3Aoau9jSSYVXDYBahgRAaaUGYkU7O4AKXkYRmX5NJ23AoXgy3S9ibvuUIBSkYgzfsL3AHuRq3sZAk4NGYkpgDUIzVbYpbNWjsAJtqQmSKPcCI0ofYGnOwA3F0Mygj2ICI1b2M/nPwBCtxt7B3AnbYJkoc7yQERElNgFKWMqklvEBVE3AG5uMslEdgApgpkiAhlkt7jb2Ay94Io9iApaNJTdmSn3AimCIC7kyIDS2JpQZl+SlgaSJ7GZ9yuBEW+xqF4AEpZNQLtsZAZYSxUTcbdgBXdyaglZE3IAStsRb22A01YF3JuewAUy79jS2BKRsrSBPYyaexkClp2FtkouAERFD8ARS0aURcrAZJfWuxe5JewAo7jG7G3sD9gBNkUPwQGnsS2MuY7mltcAa8ALd7MAIZqQ28FPlAZ6nJpA47BL8gTuzUQVmiiN2BTAO6NGau8ALCGLcEnIE1Jk03AQ3cBm1uxne73G/ygGAwwiBUtbk57gBqUEMku4C1INQLTezKHAAqrWAoixAUPYognTVMyV+4F3Jtv7JDSrgS3F32DpZbXACIYbAoYQ0a6vYmpAzBC+wATb7CtwHa9gGQq3JO8k3ICmkrmXfchhgBEKUgBE7EApRdmYvJqZsTUATAu8E7ARESUgRC1AAUJ7kMPcAFOCblgQEREApwF32FqAl9gGGApwoYbgREUAKaQtpKWZJPyBS3uiKrdQQFElDRXmTW6AyREBSlclNV4L7hmOwBTZ3HvIC00AtozMpyTcEBKlxYbeRWwNQAFDbsQpwAM0kjLuPV7ATa2Aoll3gCT7dit2IgJNSXcbeASkBTgnuTUABERbgULuU2uLUB7gSsrbmpRlXICu3sUQNO5VAUMk43JOOxQ9wM1byKvsQpx2AIglfYW5J0yrABD0so8gUtA7kk3I9LAZUGSLcCiSiBnp+8mAGzAtz2AnuSaQEAtTdGjKcdi6vYCavJJwFVVtgmewG5ky9xThbABsy34JuexRCAI8DDLsyTtdAaCzJ7AnAE1AC3IAMMG31QaTB03kBTKrYKdxq2BE13MpwbBpLsANyK2JQ+wNxZATcgXcXuBJwF2yNRABU3TsScA77kA9TFVLuCUseleAMve5C9wAW2wIgFKRSgqdgbcgM3gqtjMsVfcAGWiahgBD1Mwm5NALcgKW5WSuAFHuyICIiAUk0TqWwrYzCAiFKWMIDJC9yS3ANhbkCAu8k7kQGulElAJuRbgDNbiCV0TTqKIsAy4gF4e5E/PcBagATb3ZrsAEZlmgFuQIgIkRALptYEmtxlld99gAit2IBUbPcmoCLyUtgUOJRU1PuKfYIgCIi3AUpJrwV0UsCagm2wqdiAjTjuZSkXPcBlLuZdyICRdyICIiAti7yQqO4ARSnsQEScEQDvuDsymCAi2InsAtyX5pJSKVoYGdiF7gBJwLchK27kBGlsZe0km4A09jPYpZASGWBdVPgB6mUsCAk4HqYEAw9w2GWS3AHf7ht3JqAhMDUIyaWyJpQBkiICFpAMsAakko2QrcnbYCcNSihBsoGluYABnsC9ylNwgK3eTTSagz0ySlWAelAMVeWAEQpST3AJgZlAK8AVO5VbDHgHMXBGgewkBgiJ2A1KgzD8Evc11IDJpW3BOJJuQJpySTkpQuwGGnIk7su0ARU7XJWRAQ0l0sroDRmoJZAUoadyt7hMALu7BDGVFiTSQBD8FdXg0nJVbAZmewpJgV057AMPwTSiwOppSS8gKcIJku8kBQyNLYyBDSApwBozKW3cpc+xQAO7lbDTuTUbbBLWwGpXkHuDICIndklIFFzRmYICe5EMrwBXXYpbcNQhnuZbkCbpn7JEQERCnAArOWTGpyAEyIobhgRDVYAIhaaJOAKWtkEzcVsUXgA6ntBDDD5gRE5b9kTcuAIpXkhaQFSJmX2K/cBe4d7imkhaTAkl2ZmpNuyFbmgPjVrM11MWkzLAVuTYEBFKIuhu9gKGQtyo8gqGvAEQ9LB7gTJbEQFMFMklJNQBO6hCk5KldxewGO4kQEREBEMNXJNAEPwRpuAibgArcKV2FqAFtRuZhilIzFgMkMN3LpYAK2LpYNQBqV5Cm93uArcBq2M9TXY1VsZApm5bkUpIC6UthpD3IBe4EQDM2ZWWwJ3umLjsApyD3JNIHdgS3F7E1AAREKTYAK3JUtElDAanHYy22m4NO9jLsmgNgn7A20yT8gPT7g9y6pdie4AhheQFbgTUAaiQah+wEqvYpmxJS57Ek5AmoA1VsCSYAkQuNgAer2Lq9gICbkiLa9QC3PYCIBSkHYZhAnN2A1O6+YvYyk3di3aHuANe5NyoIl5ewF8y3ZFFSvIC1AFLYtQwC/kiJbgKUl0+4wkIGB6vYnuAC3PYCICIUkwe4DEXkur2JdUXYAREQETUoiAltBIiAen3AZYAXeCIgIhhjCAFuLsUIG3sBKqewEQC3PYB2UPcAK/kk4LuL3Apm0E6Sh7km5ADVIVBLQE9zTagyUNAK3JuVEBbuatVcDKUKCpldxqtsAErMqqvYit3QB1tdh3uXSuyLYB6fcmoJtpkr7gApx2JpIxLA31ewpyUILoBbgy7lMkBErkKSAH8yNdK8A1DAk47F1ewEApwybTAaUgAhe4APV7AVu5SnsAtyScKAIBXkur2KlOLk9wLq9gdyIDXYkovISwlsBbAVdX7ABErFsQD1exNyBANvIEMMCS+qBS9iSuBFc1KTgQMuIsAtJIUlAGSNQge4B9m25Gmk7kkoAEpKYsOzUBV5Aur2KZYIpi4GkryFSFOSq2Ay5gnt94ttqA7AUL5FMW3I0tgMlce4tqABPyxbjsZSn7iUvcDS2C/uMpCBi/cp8M047mbdgIiFJ7gEPwKjuMoIl2AbFb2JW3MvcBUO4uPYyQE/mUexJTsN12AXsZNSmCs7gS9yZNyAEU+5C6UrgSibgRQ2BEQu7sAT7lPuVScGYYGiJbDZbsCi2wQ/BqUUpgZlpxBO7GrcAJS+4tBT9Xc1KANt0DFuQAoZGpUGQIiICSvLZFVdQSsgIhThi1IEmoJv3MkA39wh+BTbYzAGSFuWAGnEGYYwxTUAZKfcXfYoXcA6uxEMMAIhTSAlHcW1Bl7kBCnC2AptADZ3koXkythYElJOPGw023KdwDqixX3gjSaAFvcLyTsUyA9jKVthJtxCAb+5K/cW0CcMCagDThowp7gMMU1G5NqPuM0pRPcDSfkU5u0ZlGndWApp9jO+wxT3Cm24FBbdxbTACuTNJpIy9wJbXKPCI0lAGRj3BytipdW7QC6gIUA29isZTak1doDL3FBAyogBcGZki7wBpJEla5Skrk2oAzMMd1sAppACTjY0wdXgm1YAh+Ch+DUopQGe5pNbSEqZKKQFtQZmCIBmUXYBSTQC2o3MyxhhDQEaV1cyaVkBllM2gWnuAFEbM1VsCTTGrYEHT7h3GZsTilAAutLsUKJRdCd7gG5d4HpWwpQoAPsgNQARswPUwGrYyLchDYEM2iCahABK4/ZDYZncCbkFcrdiVgIjUIIT7gScDujNVtiV0BE7mulBH6AAlcUhhK4GRbnsT8+SaSQGW47GlZSF7QLq7ewA7jK8A7MgF7AXS5KIAidyIBi0gK8AwIhi0gBO5C1BJSAELSXcGBERARKwpSTUABEQEakErApTAXuUWmQdzUqABblUGwtyAD0+5RaSlgUytgJuxWiUBqnYHuNOxSgMrc07mdrmptKAGoAX2AB6fcFcVUtg2AhtEwAu1gBOdiJWICSken3BODSq8gZdiGryg7e4EpdUwLnuXUybkAIUpHpQB0+4JSMsqdwJqAY1ABGltsSXcHPUmBNQF4iRbkAJWREobgluAtQBqrYyBERpJbgUReSbgqtjMALcgRAPT7l0+5dTKWwJqCTjsMTuEXgCnf3AWl5AC9h6bbgKbbAHew9PuMIG2wJqAKG9hjwAERAREQESuRKwEKUgScATs4NKxJyExYDRluSluxNQBJx2FXv2BKSmLAO8oko7kvIJ1TdIDQVbEneCq2BE0oMu+5Q/Aq24AjTsrFPi5m+7ApfkpfkZUAAp+RUPsCaW4ykANAalA6QA1TsZIBe4Lc0moMgaaUGS9ymHK77gRpJRsDchD8AbB22MinDAkk9ySUxBO+wAaYNqIQdT9yApfkZXe4Q/BpbAViewg2luBkhbT2YARGk4RlU0zuAp+SbkatjIEMdy6U7htYC3uie6IofgBYGlsUoDI07hvsQDUBEBdL3uRQyAiIewEtwJbEr7AKAUncOlTcCexIttihbyBEXzNWQEtjL3NSjL3AHsapSjYlTTI1bADs7ARpNQBkhUdycdmBLZhDZDKShgEQD2EgHsHcYsAGoXgyRAREUwBCmp2ugFvYAe5Emm9xcdmAEm53IoYENO4Q/BAbMvck4J3dgHsZKVsS3AiFqAhPcChFvdFHg02gMjSUeSmNgJ7km5LqYbsDT2Mi0ScbgBC4mUAEKcEkKSQEnIPcm03YAIiKJsBEXTBALqhC0oM77EBGqTIppAMIGrom0ypfZgMLwFQyvJLdgZIatwAZVStuKUbgtxmAB2dgNTIgELwIS/AgRl7lUAFL8mzArcDRmp7mgq2AupBvZBddjScgSUBVexoGp7gZXgelj0+5NSoAylM+xOVuaSgpT3AyabgOn3FqQDeyFLySUCAQjMSabjsSspAEosXSwnqdjSUbgHSxB1Jdw3uBO7JKRSnuTUAKVoMuwpwEywIU4Lp9ySnuBOrwUvyTp7yF32AeoKpdPuDcbmlUnsAJWjuPSzRmqrpAntBQ1cz1y9jac2dgBuQJ2FICaqWzAW+wLcBiLl1LwxdzKd9gFXQOxpA9wKlOncKn3NPYxN4AUpJqDZmq9gDrURcenyZVNzbUqAKyM1VLYWmZavEgK2GGnbYIaNdXsBNpXZnqT2NVKUfHsBoiUtTBLcBaaJuYF3Dp9wJKS6WO3aRAyomyFqQbaewpyBlqBhsWpKytIFCgya3Dp9wDqS3FNVeQdM7MKXAGulkk0zQOwCZqd4JuSSm4A7OIFJ7sYRNqNwCqyBNPyDl2NUKJABhhU0maWyAGkkESNT7QVK7gLtSS2B1TYVsBN9ii0MovJNwANQSaSBuSA1CdzL8GkzNUJgN2DUFQ5GryBJpIreAVw6vYDdWxkhSkAdlJJTsNScBS4QGlKVwiSbkqQLpZSlaGVW4pKNgKUyqmLElHcKqlsAWIUp7h3gCn2ZKzNQjLs4AW5CLSRT2AvkPSwNTewA1AGmpDp9wKGyhq4qxTYDLu5FOAHp9wB3ci13Lp9ymLQAU3uL2Kp9gv5A1TsTcFTsTh9wJOSbSD7O5bsCbkNri1HcHdQBLz5FbhshpvcDRmrY0FWwCEJBf3CWgNNwS2KzBzNgNB9byF/cZ9gByu4DUADLNAo9iewE3ASyXufR1rV9M0LTcxrOrZ7L5PI5PCqxsxmMfEVGHhUJXqqqbhJeQPudaVT6j8pzA5q8veV2kYutcwuMdJ4fyWHRVW8XPZqjD6klMU0z1VP2SZ1werb4sv4Fms9wP6bfocWuicHH4mzNDqpmFP4LQ7Nbrqq3iVY4Ncv+DufXrR5uZbQKNU1PiLWM/WsfOZ/U8XExcHJ4Dq+ti1z9WihKbUpTsrgdrvFXxWPTJoedxdM4XzHEXF+bpqVGHTpWm1OjEq/a01VJTPyP72g+sTnXx3lsPP8v/RrxznMjiJNZnU89l8gnO0Ku/8AF4P7npe9CHJr076Rk83h6Fga/wAVLCp/DNb1DCWJW8SLrBpqUYdK7Qp9zko8ClJUxK8O8Acbquf3qa0pLMa36OdfxMBqX+LeI8lmsVe3QoPxuqfEv5ccEaliaNzf5YcwuAs1RiPDT1XSerCdScNKuh9Lj5s5jU4dCpdHQkvkfmeNOXPBvMTRcfQONuGNN1vIY9LpqwM9lqcWlJ+JvS/dMD8Tyt9WXp85wUUYfAPNXQ9SzNTh5SvMLL5hPx9HidLb+UnlevN004bxXVSqUnVLqUJLvO0fedQnrd+Gpq3K3BzvNrkBls9nuH8s6szndHSqxM3pqmXXg1K9eEld96VLbhHCvKeoPnXlNC/JXC5r8W4el4lLoeWWq4zwuh7qG5h/MD2S9L1PIaxksPUdMzuDm8tjLqw8bBrVeHWpiaalZqx9ylXPAHoPrqr9JHK57r8nsFzDu+qqX8zkAoQCZqcKZgrvyX2VcDwVzv8AVzwJyE1PE0/jjhzjNZejDpxPxjkuHsbMZRp7xjU/VlWn5o8Mf1270spws3xQ12a0Su/v9o5j69oumcQ6bj6VrGm5fP5LM0OjFy2Yw1Xh4lLUNOl27nQF6+ORGlcgPUbr3CnDWWqwNB1DDo1TTMJ02wcHFu8NPuqaupfcB2a4nxbvSw1H4RxS/wDEtX/zH67gT4h3K/mNRj4vL/gLmVxFg5WtYePiafwvi46w6nTKT6X7eDoMrrq8nbb8FZOrg/mLTeHq2U7/APkGByyq9YORpf1uRnORL+8nMv8Azn8biT13cEcK5f8ADOJuVvNbSstE1Yua4LzVFNK8tzZHJWvBpddm/wD2jONkcDM4bwseinEoqUVUVrrpqXhp2A4n8P8AxQfSDrWO8vmeYea0qumzpz2l42F0v3bTPO3AfP7k7zRwcLMcveZfD2vLEj9jyuew3iL/AAG1V/EeDfVT8PvlLz54ezuf4f0XJ8L8ZUUOvJanksJYWHi1L8zHoX1aqX5UM6QuMuHeOeTnH2pcJazRntC1/Qc28vmFh11YWJRiUO1VNSh9LhVJ90wPZtwsX6RtPs4vufLSdLno/wDihcd8t9ayfB/PLU81xPwli9OBRqGLXOd02lwlVK/stK7p3O4vhXinQuL9ByPE3Deq5bUdM1PAozWVzWXrVdGLhVK1Sa/+pQH9h7jCiTNLVTkapiwFLAEqp2ZpK90AS0Su7i9wA+rrGpU6Rpeb1OrAx8dZTBrxnh4GG8TErVKmKaVep2sjh7qXxVfTBo+o5jTdTzvFGXzeWxHh42Bi8PY+HiYdS3pqpqcppymcyMahuh2btt5OrD4u3pgy2BlNP9RfCWk04GJXmKdO4lWWw/q1dSf0OZqSVnZ0VVd26fIHn5/Fq9K35mo8S1fLQsX9Z539PPqe5ZeprQtS4g5aalmMXB0fNrJ5zBzeWeBjUVOhV01OhuelpuH5pZ63+M3h1XlT+uP8xzQ+FRznfLb1FZfhDUM59FpXHeEtLxFVVFNOaTdWXqvaerqp/wAKO4HefTMXck20wodKX1X7OTVmBIuleCc9gUz3AW4MtVK6ZsJTVmB+O4+5tcu+VWUy2e5j8aaTw/l85U6MHFz+OsGiupKWk37Hj/F9anpTpr/2QHBUfudToq/kk8pcV8G8M8Z6TiaPxTw7purZSuV9BnspTjUXUOFUnE+Vc6oviJ/Dw0zlnpePzr5IaNjYXD+HV165o2DR9JTp6f8A3/D7/Rz9pdpA7D8P1o+laqlNc/eDWv7o0/qP0PBHqO5Gcx9Zo4f4E5r8Oa7qWJTVXRlMpnaa8StLfpVphHrWV1V011J0UuHf6p+g4A5gcU8s+LdM424M1bE0zWdIzNGZy2Yof2aqXMVJb0vZrugPZ9Vaas7/AMhpOTwT6RPUpw16m+VWR400rFpwNVyqpymtZD6ROvK5pU/Wlb9Ff2qWedlACRmqQl+QPoa5r2lcN6Tmtd17UMHJafksN4uYzGNUqaMOhd2+x4pxPWL6X8F1U4nPnguiqlw6XquH1r507/xHmPMYOFmMCvAxsGjFw6101UVJNVLumnZnGb1Mehfktz84Yz2D+SemaFxN9HVVp+saflKMDEoxkm6VidMKulvdNeH2A/aUesr0uVzHPzgz+E6P1Di+sT0w0qmqjnxwZV1bKnU8N1P/AAVLf6Dob0r0+8xdU574fp/Wk4mFxRXq1ek4mFVhQqKlerGqUT0Khdfyg7ufTt6GORvIXhrT8vkeDtP1jiDDw087rWo5WjMY+NjfnOhVprDpmySWyXcDkFpGuafrmk5bWtMzmFj5LN4VONgY9DmivDaTVSfiGeMNR9W3ps0rO5nT9U548I5XNZTEeFj5fH1GiivDrThp0u6PK+Xy+FlcFYGDg04eHRT0U000pKldkktjwT6ivRtyU9QvDubyHEvCWQyOrV0VPKa1kctThZnLYj2qqdP9kU7pgf1qPWT6Wl/u98FfwrQGJ6yvSzS/9fvgtfLVKGdCnqA5J8X+n7mXqvLfjHASzeQxHXhZhYXTh5rL1OMPGp9qkv0o8aVYtSs6FO96QPY1XrN9LbsufvBn8J0fqP6nD/qn9PXFmtZPhrhjnLwpq+qZ7EWDgZXJZ+nGxMSt9kqJvZnrxcpuCsbmXzI4Y5fZeqnCxeJNXyumU4n/AIP6XEppdX6Gz2JOT3p85WcktAyPDvA3BOlZKnJYdFCzaylDzWLXSr4leLHVVU3L7QB5Mobqb9rHyUprcFZbD1Lu4Am4Poaxq2n6Fpub1jVs3h5XJZHArzOZx8WqKMLCopdVVdT7JJNv5H3nUvY+PHwMLMYVeHjYVGJRXS6aqK6U1Umrpp7oDxHV6u/TJQ61ic+eCaHhvpqoq1bCVdL8NTP8Rj/swfTAn/r98Ffwrhnj31Sehbk9z74O1JZLhHTdD4sowcTF03V8hlaMDEWOqW6acVUpLEpbSTlSdHOjcrONOJOY+Dyr0fRMXM8SY+o1aXRlKKLrMU1umpO1qVDbfgD2CX6u/TJiVU9HPbgut11dNKp1XDdVT8JJz/EeWNL1PI6vpmU1XS81Rm8pnMDDzGXx8NzTiYddKqpqT7ppp/ecV/Sb8P8A5Ten7hfIZ7X+H9O4m41xcOmvUNVzuWpxacPF3dGBRVKopW3VEuDlhhYWFg4VGFhYdNFFNKpppShJJbAfjOOucfLXljXlKOYfHei8OvOur8H/ABhmacH6Tp3idz8fjesb0vYCivn5wWn/AHUwzyHxbwLwjx1pVelcX8L6XrWUqmn6HP5SjHpSfhVK2ydvB09/El9DOl8h8fA5s8r8pXhcIapmFhZ3T6vrLTMzU309Dj+xVR3dm4A7OqfWX6Wm5/q+cGT/AHTo/UbfrO9LCV+fnBs/3SoPXJqxKsNul0Uz3TWx/R4cyC13XMho+JjUYNGdzWDgVYjSSoVVdNLc+3VIHsTYXrL9LVSlc/uCav8AGuF+s1X6yfS219Xn5wVM/wBtsNH0uW/pG9PXAfCWmcPaZyq4bzWHlMvRQ8zntOwsxmMeuL114lSd27+D9ZT6euSUyuUnBz+ejZd//wDKA/gUesb0vQ2+ffBP8LYX6za9YPpgrXVTz64JqXlarh/rP7eL6dOR2PT04vKHg7a3+kmX/wDlPGHM/wCHz6XOZenZnK53lhp2jZrGT+iz2i0fguNg1eYX1GvZoD9i/WH6YaZ/+3ngz+FMM/Y8v+cfKzmnXmqeXnH2i8RVZJUvMU6fmqcV4Sqnpbj5M6PfWZ6GOOfSxqj1rLV4uu8E5zHeHktYWDDwam26cHHSUU1xtVs4scn/AIKPV+NuZ9LpVL/BdMlRD3xQO1ampS4PyXH/ADb5b8r6Mtj8weN9I4ews31LBq1DM04NNfTu5f8A+x+tpphbH8bivhThri7IVaVxNw9p2rZWumqmrBzuVoxqHS7NRUnE+wHjSn1i+l1/7vfBT+WrYQV+sf0tUqVz64Kt/wCdcM6oviY+k3QPT5x1pvGPL3SnkOE+LHi9OVpof0eTzmGpqoob2pqTlKezOEdePU/zKf0AexsvWX6XanC59cEr/GtB/e4S9SvIbjrXctwzwdzd4W1jVc3P0OUymfoxcTEjeEmdAvpW5K4/qF54cN8sViVYGU1HGqxdQzGHSnVgZXDpdWJUvuSp/wAI9gLlLyG5Tcm9Fy2kcveBNJ0rDy1FNNOYoy1LzOJCjqrxWupty+/cDyFTW6lP+YVcWklZJL2ACHaICGKvuAq+5/D4v404Y4C0TH4j4w17J6RpmWj6XN5qvpw6JcKWf3FsfV1HJZHP5XEyufyWBmsHE+3hY2Gq6avmmoYHijG9X/phwU/pefPBVP8AjXCn+U+tT6x/S26/9fvgt/PVMM4SfFB9GfAOicva+fPLPh/K6LnNKxsPB1rIZHAWHlsbAxKopxlSrUVUVQrWcnVLXU8OppYata6A9jir1lelmiFVz94Kp/xphnyZP1fembUM3g5PT+ePCGax8ziU4WFh4Oo0YlddVThJU033seutwto+c4q4j0zhvT8JVZzVM5g5PLUpb4mJWqF/KewT6Z/SDyj5CcEaXpmkcFaVj65Rl8N6jquaytONmcbNb1tVVr6qVUpQlZL5gcgaMSjEw6cSipVU1JNVLZp9y9xYARCmgmQIk42LbcojuApts0CiBAG4PEev+qz07cMa1meHuIuc/Cmm6jkcV4OZyuZ1GjDxcKtdnSzy21NoOAvxQPSTofMbljqXOTg7h7BwuL+F8GrN5uvLYKVWfySTeKq1SvrV0UzUndwgOSi9Y/paiXz64M+/U6EfpuA+fvJrmjqmLonLvmbw9xDnsvhPHxcvp+doxsSjDmOppdpaPWgrxKqHHRT+g84ejHnPVyO9QnC3HOPmFgZD8JpyGpKelVZPGapxJ+T6X909gPYvu1Zh8z4Mjm8vmsrh5nK49GNg4tFNeHiUVdVNdLSdNSas0005Pn3uBETmLCtrgScFbd7Db2BgVSmI7AlJqxW7QBhTLk2koCop+qAtKDKcbGuwb7ICllMokiahAhexkrjswCWtjSfncJXgANmYlz2GbIJiwE14CGzSckrdwCGLcKRM4jihuUvmB8GfzeWyWVxM1msWjDwsKl1111uKaaUm22+ySls6VfiJ+vbWecnE2ocpOWWt4uW4E0vG+gzWPgN0vV8ahxVVU7N4Se1PeJOXvxU/VNmOU3K/L8quFM68LiPjWmujGxcOvpry2n0ysSpR+dXU6aV7dR0rYuIsatvpVPhLwB9zR9Nz2v6plNK03LV5jNZ3Gw8tgUUq9eJXUqaUl5bZ7APom9KfDvpn5UZHTfwDCxOKdYwcPOa7n+lddeM1KwqX2poUKFZuTrP+FFyFy/M/nxXx5rmSWPpPAmCs9hqtTRXnq304NL+X1qu+yO7zD6qaFN1uBuhwoJu5TK2IBhlVZIur2JrqQHw5vBw8zlq8HGwqcSiul01UVU9VNSahpp7r2Okb4lXpCXIzmJluY3BOnKjg3i/MYldOFh0W0/O2qrwm9lTXPVSvZo7vok8I+srlBgc6fTvxjwbRlqcXUHk689pre9GbwV14bXu+mPkwPoeg1dHpF5WptSuHcFOPKqqPPzaascffQbNPpG5YU1UOmr8Q4dNSe6fXXM/fJyBpp+qrgKbZV7D9nsDcgZS8nSv8Y+r/ALozRoUP8m8vL/8AWYh3U9jpW+Mf/sjtH/vay/8AOYgHAX75O3H4Kl+D+Yz/APO2U/mGdRvV7Hbl8FJ/9p/Maj/zrlH/AMwwOzJ0TdblSmnDNbE4YGMVqHT0zO51AfGS5UZDQuOeFObGnZajAxuI8DF07UOmlJYmNg3oxH71UP8AiO4B0dXc64/jT05b+o5wIsR0fhP5S19D7vD/AASvq+6YA6eVU6ak1ujtj+Drz71bWtP4k5F8Q5zFzGW0jDo1XRViVuqrCw6qunGw0/2qfQ0u1zqcradThbM5yfCMrzD9UGK8BV9K4czv0nT2vRE/fAHd9h0xQou4NSfFhV1VYdNUzZXk2twNkDqgG57ATu5XyGECcF1ewC9j8Hzv5baVzd5VcTct9XwKcTLa/p+LlZan6PFdM4da91WqWfurmcRTTHU07w1vsB6vHGnDmpcJ8Tanwzq2DVh5vS85jZPHoqUNYmHW6X/JP3nw8McQapwtreR4g0XNPLZ/Tcxh5rLYtLadGLRUqqWn7NfxnNT4tHIpcuufdHMnR8r9Ho/HeX/C6+mn6tOfw4oxl7Suir9JwXvTVHcD2WfTxzcyPO7k7wtzJyfSqta07Cx8zSnKw80l041H3Vp/pR5LW51gfBr554Wb0DiTkPrGb/0Tp2Ita0imt3qwa/q49FK9quirfu7HZ/KewDMg20yTgG5YGpRUpdjIpwAvt8z+brWj5PXslmNJ1LKYWayebwa8HHwcWlVUYtFSh01J7qGf0t0Yrq+jh/8A1sB0O/EG9GOc9NfMKviLhbL4mNwLxJjVYum1xLyOM71ZWt/OXS+6jucQOnpraqTSTPZW5tcuOXfqQ5YarwTxB+C6roerUYmBTmMKpVvLY9FTpWJhtfZxKK1/Kj1+vUTyB4v9PHMvVeX3FuDidWWxKsXJZrojDzmVb+pi0ubtrddmB+k9JPqh4o9MfNHJ8X6Vj4+No+Z6ctrWnKp9Obyrf1lG3XTvS/aD2AeXPMHhjmZwfpfHPB2q4eoaRrGBTmMrj0OeqlrarxUoaa8o9YiluipVKpyjnZ8NL1o4nJDjHD5Uce5+r8ieIsxTRlsXExHGmZ2pwsRdlh1zFSt2YHdvS6qlc10o+DJ5rDzWXw8eiuiqnEpVVNVLlVJqzT7pq6fg+V132AaqrOD4sSlV4dVMS2o+R8kTYKqIvPcDg9oHJ/SqfihcU8brJUNZbgrL6tTt9XN47/B3XHnppdznFhJLDphRY468OYNFXrn41xmr08vNLT95zeIciaa4pSgBqTYfmx3cGuqe25dPuB19/Fw9POn8a8n8pzm0fIxrnBOMqM5Xh0/WxtOxXFSfnor6Wvaqo6YcSepykvZbL5Hs+cxeENJ4/wCDdY4K12mmrIa3ksbI5hVU9S6a6Gpj23+49bPm5y21vlNzK4j5ca/l68LPcP5/FydfUoVVKc0Vr2qodL+8D5+R/GFPAHOHgrjmpro0DXsjn601vTh49NVX8Unsu6JqOW1bTcvqmTx6cbLZzDozGBWtqsOulVJr2ho9WynEVFVuz3TO+j4a/PSjnH6a9Fy+ezXXrXCFX4jzyqxOqp0UKcCtqO9Dj/B3A5ctrYw77Fh1qpHyQvABTSouL2YmaqulOwHwZhuilOUvrUu/ib/xHW96AeReS4r9SPNn1I5zLUY2l5PiPP6bw9U6U6KsWrFqeNi0z3pp6FP7pnNH1O8z8LlTyP4t4xwqXiZ/L6fXltNwk4eLncf9iwKafd11p/cZ9MPKdcm+SfC3AlfT+F5PJ04+o1x9bEzuL9fHdXv1OPuA8sULooSahIftbA02pmw0gE9KPHPPzlNpXO/lNxLyz1nDo+i1zJYmBhYlST+hx4nDrXuqoPI9SkxVhrEpdD7oD1fuOeDtY4F4t1bhHX8u8HP6Pm8XJ5ih7qrDqdP8cT95/GwMerLYlOJh4nTVhuaXTuqps5+6Tsy+Lf6VMXStbwvUXwfkqqslqPTleIsLCotg5hKMPMtLtUvqv/iz3OsfEToqdLTtYD2D/Qh6hMH1Cen/AEDX89mlVr2kYNGlaxhqq6x8KnopxH7YlKVXzOSVFLiYOhv4cHqgXp75z4OjcR5iqjhLjCrD0/UW3bL4rcYOO14pqaT9jvfwM5hZijDrwK1XRXT1U1J2qXZoD7G24Onqd9iV9xdkB+O5pcs+G+a/A+scBcWZDBzemazlq8ti04lPV09SfTWvFVLhprwcBvhW8v8AUuVPN/npy31eitZrh7N5PJ1V1b10UYmMqH99LpZ2TVpVUVUvZyeCOXXKTXeEfU/zQ5k1ZCjC0XjHS9H+gxqa1NebwViU4ydPb82/uB56qbWxhzW77GqNrvsPSkrAdeXxncvgVch+E81XT+yZbiV04fyqwKpOml3Z3M/Gdn+oBwz/AHyr+YqOmUDm78IDBpxPVo666E1h8MalUn4c4Sn+U7w8Kp9C6ZiLSdIvwe1S/VZi+fyW1H/p4R3d4f2KfkBuLFDLq9i6vYBd1AK25TdMvtAMoxVS6tjaQgcbviBZbAxPSRzKoxaOqlaT1x7rFoaPXsqrbd3PVc9hn1/L/uSuZif9pn/OUHry10w0p7AeUfS7lKM76ieW+XxKU6auJ9Pn9+T/AMx7JuA2qUmoamV7yetz6UXHqO5bPxxRp/8AOnsj0J9T/wCM/wCUDe4wyiLk6gKGHSxTgG32QFVfYobIU+wEk0xlIiApR/N1nSMtrWmZvS9RwKMfKZvBrwcfCqUrEw6qWqqX802j+g5myP5mtcTaHoGHl6tc1LL5GnOZjDyeA8avp+kxsSrpw6KfNVT2QHrneqvlBmeR/PXi3l7j4VVGBkM/Xi5NtfbyuJ9bCqXtDa+48SYWJVRXTUqulTE+Pc7UPjLck/psrwzz30nJzXg1fiLVa6ad6PtYFdT+bdJ1WOiqn6tVoYHfv8OLnlVzq9NWhVapnPpdZ4ZpWi59tt1N4a/Y66v+NRF/Y5WUpxc6UfhH88lwBzyzHK/Ucz06bxzlng4arrimnO4X1sN/fT1U9jusoxVXTTVSrNJgb+qDaZdPuTUABDFpM9SXaQNJwKSmUEWmSTgCqYEQGpUErWMuwzLAZRVF0+4VOAGPARO+4vYz7ga6UZdmapKEBluTSVoKVMQIAlBNSS3YgZlqxjHqqWG1Ru7J+Pc26WflOaPElPB/L7ibiituNK0jN5u3mjCqa/jQHQv8QPmzic3PU7xdrOBmFi6dpmbq0jItNtLCy/1W1eL1Op/ccb8JVuqaVJ9/WtTxdX1HNaljy8TN41eYrbcvqrqdTv8A4R9PAfTX2vb5Pf8AzAd3vwk+W+X4U9L2BxjiYDw85xfquZzmJW6If0OHUsHCU919Spr5nOR9keGfSBoFPC/pq5baCsNUfg/DWTxaqUo+ti0fSt/NuuTzM3aQJ2QJSCupkaQHpQS1Y0Z6XIFZbHx41CxKOlpQ/ZP+U+SEnsMLwB9DR9D0rQtPwdL0bIYGSyeXp6cHL4FCoow1Mwkttz70xZGghATUg1BT7lEuewB2Olf4xyn1HaR7cN5df85indVC8HSr8Y7/AGR2kf3s4H87iAcAjty+CnbhLmN/dTKfzDOo+F4O234KtVS4R5jtX/00yn8zUB2btthFWxn6WiilOtwweYwndV37LyBvrVChnUH8ZTmlk9b464T5VZLN0YuJw9lcXUc6qapdGNjtKih33VFznN6tPW5yw9NOgZvAxNUy2r8ZYmHGR0LBxOrE6mrYmNH2MNd2dEPH/HHGHNrjzVeN+LM7j5/WtdzdeazFaTqbqrdqaUr9KTVKXgD8lTRNURMna/8ABx5C6npOS4m56a5lq8HA1emjSNGdVPS8TDoqdWPiJNfZcUJP5ngf0cfDU5i85dWyHF3NjS87wtwXRVTjVYWZw3hZzUqJ+zhUtTTS+9T7fM7oODuD+HuCOHchwtwvpWDp2maZgU5bLZbBpSow6KVZJLv5fdgf28OFQktvHgHux6krFHVdWALpQRpg2uwAQrYXAGMfGowMKvFxKlTTQnVU3skt2fT0/Usrq2Rws/k8VV4GYp6qKkt15PxXOrifF4a4Fzn4PiujNZ9LJ4D8VVr6z+5Jn8TklzF0XUeGMlw/qWewsnqGm4dOXVGLXH0tFNqaqW9zis/K8XH3vw8rJ63/ABuY9LPPrfk4/W9f14s+JJyOq5yemnWsTTMssXXOEk9d09Kmaq6cJP6bDXf62G6v0I6D8ehUYjSm3k9orVM3ouYyGNhajmMtVlsTCroxKa8SmKqGoqUd01J65Hqe5dYPK3nlxfwbknRXkMtqWJiafiUuVVlsT6+HH+DUkcjjzYZZfGWWtX4ZTH5Wen2PSxzmzXIrnnwlzEwsWpZXIZ2jCz1Kqa68piNUY1L8wn1fNHsa6NquT1rIZbV9PzFGNlM5g4ePgYlDlV4ddKqpafumj1bcNxiLup2R3u/C75z4nNb02adoep5nExtX4LxPxPmKq63VVXgJdWBW2/3Dj7kfRi5jpLsZ6YdgUrubWwFE7g0kjRiqrsgFM+DNVPobTaix8kvyfHiqaXbwBxy9CzxcXlbxJ9LXVXRhcf8AEmHh01OVRT+GVOF7S2/vPq+ur0kaV6neVmYyunZfCwuMtEwsTMaDmulKqupUtvLVOPs17ezcn9L0OUrD5YcUU0pJLmFxJ/ltRyGxaaWqk1PUofuB6uvEXDmrcLatnNB1zI4uUz+Qx68tmcHFpdNWHiUtp0tP5TJ9HCx/ofreOx24/E/9EdHFOk5z1D8tNNper6dgqriHJYVKX4XgU7ZmlJfbp/Oe7SOorHXTW0qelPsB2+fC99beJx1pOW9PnMnV6Ktd0zB/0gzmYrirO5alXy9VTd8Sm/S+6hdjsgw61UlKb9z1dOGeI9a4V1vIcRcP6jj5HUNNzFGayuYwanTXh4lDTTVSutjv29DXq10n1P8ALDLZvNY2Hg8XaJhYWW13JJw3XCVOYpX7Su7A5OQkFWxoxiuKHAHHThjEn1zccYdX+95pcf8ALMQ5E00yjjjw1/s6+N//AOnel/5ZiHJDC/sdPyAVFjQNIzLA+PEwqcRxVSmmmrnUZ8Y7katF444f54aZkXTluIcB6VqWJh02Wawl1YdVcftqJUvvSjt5S2Z4Q9ZPJnK89PT9xbwK8vTiZ/Fybzmm1OlN0ZvB+vhxOzcOmfDA9cmqldThuJsc5/hPc7sLl36gKeXmqZynC07jvA/AaetvopzmGurBq3ial1U/oOD2ey+Nk83j5THodGLg4lWHXS91UnDX6T+lwhr2pcL8SaZxNo+PXg6hpOdwc7lMSip01U42FWq6IaurpAe0ThU0xY+Rnjr0/wDM/Ic5eUvC/MjTam8PW9Ow8xiqbU48JYlP3VUs8idUWYD1GWpTZWd4MpuYkDxBzu5SazzW4m5fZbExsu+F+HeIPx7rWXxG/pMxVgYT/BsOmnaqn6Ry/keXsulRRCpifrNfunufJVTTvC3BUq9gFtMqXcGlGxKwGnsF0LcKWDpbvIH8DjXgzh3jvhnU+FOKNLw9Q0vVstXls3l66U/pKKlFp7rde50IetD0f8Tel3mFj5F4GYznCOqV142iaoqG6K6G5+graUU4lO0PdI9g19Kd1c/I8yuWXBHNzhbPcE8faBldW0jP0OnFy+MlNP7uh70VLtUrgesdh4ldGJTD6Lq6mUd2fwvvVsucnLhcquMs88Ti7g7LrDoxMR/Xzunpxh4l3Lqo+zV7Qzit6m/hM8weAcXN8T8i68xxdolLdS0ypRqOXpSl9KVsZfK5xC5Zcecy/TPzX03jbTstntG1/h/Mv6XLZrArw/pKPs4mDiUtKaaqW184A9lOmtNSTcnjT0/c6+FOf/LbSOZHCOaw8XLahg005jBprmvK5mlfsmDWuzpb/Q0eTEoQGUm99iWFQqupKH39zYPYAagl2XkewP7SA6+fjM0qr0/cNN9uJ6F+nAqOmFuGdzvxmm16fOGo/wDGjD/mKjpiW4HOP4PSqfqvxn2/JbUP+ngneBhf2On5I6Qfg9P/ALq3Mf3r6h/0sI7vaLYdMeANNtMCNQoAyKnsA0gMuA6maCF4A47+vtKr0lczG/7TP/p0Hrx1NupfJfyHsNev5tekrmZDj/SZ/wA5QevNUlZ+36gPLHpQSq9R/LZPvxPp/wDOHsk4ff5v+U9bX0nt/wDZI8tf76NP/nT2SMP875v+UDbbuVKkNyAXS+xTGwS/JAREK3Ak4YzIPcWvFgKqpUpt9jjHzQpq5s+qvgPlfg41WNpXL7AfG+tql/VWabeFkMGv3lVYse1LOQ/EOuZLhvRs9reqYn0eUyGXxMzj1t7YdFDqqf6EeBfRxomf1nhvXue/EeD/AKdc1dWr1ul1Xry+m0/seSwJd1SsOh1RsupgfuPUvyfyPO3khxVy3zeFRVj6tkK1lK6lP0eZoXVhVr36kl9564nEWkZ3h/V85ompZevAzmRxsTLZjDqUOjEoqdNSf3pntGZltroUtuy+fk6Kfij8lKuVnqIzXEem5OnD0fjfDr1bL1U0pJY6apx6VHv0v/CA4rcB8W6lwNxVpPFukZh4Oc0fOYWdwK6ZTVdFUxZ91K+R7JvJnmLpHNnllwzzF0TGorymv6ZgZ1Klz0V1ULrofh01SmvY9ZXD+q1PzO3f4OvO/wDHPBOucjdSzjqzGgYj1XTFVU75bGq/ZaV7U4jf6QOytuGDaYJyupl1J7ICDpRrsZWwGpewKO5ElIDCiwGko3Ky7AZdy2F9gA0nIVIqdyq7gDHsBJSBRJpOLMzMEBPciLcBTNGWoF2AG2eHvV3nMbI+mnmTm8vS6q8PhjPwl74bX+c8wM8c+oXR8TiHklx3oeDhfSYmb4c1DCop81PAqj+NAetNjqMRXn6lL/8A0o+bT1OYw3+7X8qPjzFPTUupNVr6tSfaEiymJVRiKqj7U2naQPZp5MKOVnCC8aBp3+TUH7VNs8Yem3W/x/yJ5fa3TUqqc5wzp2JK/wDQUJr5pq55QSgChIQlMQMYuJTh0uqupU0pS27JI/NrmTwHWqvo+M9BrVH2mtSwXHz+tY/QZnLYeaw68HGw6K8PEpdFSqunS7NbeDjlzQ9AHpl5m5LHWb5cZHR9SxU+nUNGbymYoqe9U02qv2aA85U8e8HtKtcUaNHn8Y4X/wAxjF5icE0L6/GGh0X76jg//Mevl6rOQXGXpg5q57l9rWex85kelZnSs/NVKzmVe1T7KpOzW092eF3qeZq+1i4r+eIwPZw/qk8CqE+NtBU7TqWDf/8AUff0ri7hnW8f8F0niPS89jKh4n0eWzmHi19K3qiltx7nr1ekXkVq/qY50aTy3wdSx8jp1Srzmq5qiuqcHK4cdTUK1TmFJ3n8lPSzyW5BYSr5bcEZLTs/Vg/QY2pVTi5vHo/d4lV3O7Wy2A8vJOpy+xotkZlsB3k6VPjGJ/8AZHaQ/wDgzl/53EO6p/5jpW+MZb1GaOnuuGcuv+dxAOAp23fBXU8Icxk/7a5Pt/5FnUidtvwV6nTwjzH9tUyf8ywOQPxB9b9R3L3ljRzV5FcbYum4fDaqetadRk8PGpzGWqf9mpdSbTo7rwzqi1719epvizMYWU4z5rcQZjS+rpzOV03HoyFWNhTsq6KW047nsA61p+S13TczpGqZTBzOSzuFXgZjAxaZpxcOqlqqlr3TZ69PrR9Oue9OHO/V+D6MvifiPOf6YaJmKpdOJk624UxvS5pa9gOS3pc4N+Hf6hOJsrovFmV460jjDUa4w8truv8A02DnsX9rRj00UzU/FUPsdlfLT0k+nvlTXhZrgblXoeRzOE01mq8D6bHVSdn1YktOe6PXP0/OZnTsfCzOWx8TCxsCpV4ddFbpqw6k5Tpaumn3R3ifDc9XuJ6gOX+LwdxtqNONxpwphUUY+NVCq1DJbYePE/aW1Xh+QtjmZh4P0T3ceNz51Uo3MddOI4pdxSchHyAwbasPYAhxAoSAj466um72Ntwfzdc1XA0bS81q2ZqjCy2FVW/LhWS9zDPOYY3K/UWS5XUce+fvEuHrHE2FoOXqTwdKo6Wl/wCFru/0UpL7zxV1LDr8x2USeR9I5Ncfcaahj67qqw9Noz+LVj115ifpPrObUKYi28H7PD9NWQeCqczxNjvEi7oy9MT+k8v7HivJ+V7GfanHqW+t3Xr9O78Xe6Xj+HHgyz+p79beB69Q6qPo68RteJOG3xCeXK1LRNF5n6dgp4uSr/Fmea3eHU+rCrfyqbR2XZr0x5nBpqxNM4spqrbtTj5fpp/TS21+g8Vc5/TfxDrvL7XuFeIdOozeR1DKYmCsxlqvpFRiRNFd1KhpdjLodLyPiO3h2OXjvxn3q79J2Oz0+/18uHiym/8ANOjWmlrEhOPrQmc2PhYc+P6lXqHweDNTx3haLx7gPSsWp12wc0n15fEj5p0f4Rw84n0LUOGdf1DQdUwXhZ3Ts1i5bHoe6roqaqPi4d13UOHtcyOu6Vj1YOdyGZw81l604dOJRUqqXPzR6fjlMpuOlZY/G6e0dh101Urs4X/1+mTZ4r9N3N3S+eHJjhTmVpmLTU9W0/DebpTvhZuldONQ4mIrT/SeVKX1bMyYo1MkkkCfYCalnxY0UpVNxH6j5tnJ8GavRPyA46ehzEdfLHiylf74XE3+WVHJClO0o43ehZL+pjxU/HMPiRf++M5J7ID62oZbBzeVxMvjYdGJRi0uiuiunqpqpdmmu6jdHR78SD0Y4vIXjmvmLwJpVdPAvEuPXiU4dCmnTM03NWC32obc0P5rsd49cV2Xc/Jcz+WnDHNfgbVuAeMdOw89pGsZerAzGFVSm6Z+ziU+K6XdMD1jKKXTVdQeVvTxz+4w9OvMfTuYXB+ZmrL1LDzmTqf7Fncs39fCrXh7o/qeq702cW+mTmtqHAuv4deNkMSp5jR9QSbozmUbfTUnH2ltUuzXi54UmpeAPZk5Lc4+D+d/L3SuY/BWd/CNO1TDVXS715fE/PwsRdqqXZ+T91XNSn3Ohf4f/rJz3pr5i4WhcSZ3Hq4E4jx6cLU8HenJ4u1GaoTe6dqva93Y739K1LT9Y07L6ppmYw8xls5g04+BjYdXVRiYdSTpqTW6aaYHgfhnDdPrk42fnl5pX+WYpyHof1E34OPnDtSfrl41Xjl7pn+WYpyBVsOn5AalvYGn4KjY11ICVlc+vml10OlOLbtStz7D2PidPUwOg34j/IT+ol6jtZxdLyf0Wg8WuvXch0qKaHiN/TYS9qcTq+44p0NKtKpwnaX29zu9+K9yPfMT0+YnH2lZD6XVuBMws83Ql1PI1xTmF5aSar/SdINdDl+wXena18HHn2sfK8SchNaztX7A/wAeaOqn9mlxTj0L73TUdolMtbzHc9bv0rc4cbkXz14U5i/S4lOV0/PUYeepov15XEaoxVDaT+q27vsexxoeo5PWNOyupadjUY2VzeFRmMHEoc014dSVVNS+aaCP6FNKak1KJbGQNStwbkptAAQwwGUBOhTIzG5SmFdXSpacATqo6odV3sfi+Z3Nrl/yd4ZzPGPMPifKaLpWB/37HqvXV+1ooX1q6vZH5f1L+obhD048sNQ5g8Uv6V4SeBkMlTWqcTO5pr6mDTfbvU+yR0J+oX1KczPUhxhjcV8w9Xqx1TXWslkMOp/guRw3tRhUbbfnO7A50+oD4w+fzFeLoPp64Ww8rRN9a1rDWJVUo3w8BWp+9n43kn6XfUf8QPU8jzM5/cbZ/KcH4eJV9DmcfAoWPm6FUppy2GklRT263PtMngn0C+l+v1Lc7MlputZep8J8Pv8AGGuYl19JQpeHgJpb4lUJ7Wn5HftoOj6boWm5XR9JyOFlMlkcCjL5fAwlFGFh0qFTSlskgPHHIb03crfTnoWPoHLHh6vTcPOLD/C8bFx6sXFzNdHVFdbdp+s9ktzyyna5OlSi3VgJtAtyhktwNGatxbgG7p+AOvn4zTj098Nr/hPhv/mKjphk7nfjOW9P3DS/bcTUfzFR0wvdAc4/g+OPVbi/3s6h/LhHeBhP6lP/ABUdIPweqZ9VuM324Y1D/pYR3fYamilrbpQG23FjK3RpWQdwNBMFKCrsBNywFKS6WBx19fy/7kvmX/cR/wA5QevNiKVT8j2GvX/b0lczP7itf85QevLU5j5AeWfSem/Uhy1S3/KjT/5w9kfCT+t7t/ynrc+kz/ZJ8tf76Mh/OHsjUNy/mwPklRBlqRh7gBWWxEQCnDF3VjJpbASsrmW1SupmmpPix30YbcN/IDjp6zNZz3EHDPDvIjhfMV063zS1jB0XFdG+BpdDWLnsV/uVhU9Lf7o89aBo2Q4d0jJaHpmEsLJ5DLYeVy9FKhUYWGumhfoX8Zx35YYtPNr1X8c8zlOZ0Tl5laeCtErf2PwyqMXUMWjtKbpwp/ctHJyminpULsBjp6lDUo4efFB5I081PThn9e07T1i6zwTi/jjLYiU1PASjHw186el/4BzHiFY/n8QaXk9b0fN6PqOBRjZPO4FeBmMOtSqsOpdNS/Q2B6t+NT01xvZQ/K7fxQea/Rnznx+RXqF4T44eLGR/DFkdTo7VZTG+pXPymfuP4XqZ5R6hyR53cWcuM5hOjB0rUK1k6nP18rW3VhVK110uPuPGeWr+ixlWqnS6Xut17ge0tp+cy+dyuHmMvi04mHiU0101UuVVS0mmvuaPszBxc+Hbz0y3Ov026BmM3mnjazw1T+I9TVUdTrwv7FXu3FWH03cOUzlB1NuH4A29jJrqRl3YD0pALaBKQFOAdxiCaaAzDk3KMitwNGajRmpABS07GmlALwACkmiagpYFG/sGxqLfMFGz3Am2x3B22GnYDLmT6uoZbAzmWxctmaVVhY9FWFiUvZ01KGv0M+43Nk7masOlrb3A9av1I8uM7yo518ZcA53DeH+KtYzNGEmo6sGqt1YdS9nTUjxjh1Oh2+47LfjFchM/pfGOic+tFyDr07WMJaVq+JRS2sLNUS8Gurwq6ZXzpR1pVLpqUfMDvp+F7zAp439IvCeTqzCxM1w7jZvR8ZNzVTTh41VdE/OitfoOXfa51JfBp5vYGm8ScU8l9RzlNFet4dOs6bTU0lVjYS6MWhe7ohwdtiqsA9KDp9yTcmgM3psHn3GpPdGKm0twOsj42HDumLg7lrxHTgJZ6jUM5kPpFu8F4ar6fl1L+M6ld59mdvfxrap5Zcul2WvZpL/k51C1WraWwHZB8FPI5bMczeY+axcKmrFwtByuFRU1emmvMN1R8+lHcHRSlRSt4R1D/BLonj/mdWt1ouR/n6jt3VShAbMxeBmN3uTtcAdKOlX4x9vUdpH97WX/AJzEO6ltnSt8Y/8A2R2j/wB7WX/nMQDgJ1M7b/gr0dXB/MeqbvVcmv8AmGdR525fBUf/AGpcxqe340yj/wCYYHZfThzZnET4lfpsw+efIvMavomn4eJxPwZTialp1VNH7JjYCp/ZsD3lQ0vKOYEWUH183h04tFVLwqcRVU9PTWppqs7NeGB6tGOq8Ot4dSaqps01dPw/c8oem7nrxFyA5vaDzI0DGqSyWOsPPYCdszla2ljYdS7pqY8M8ufEY9N+HyE58Z/OaLkasHhri+rE1bTJT6cGpucbAn9zU217NHE+h9NSa7MD2feX3F2icwOFNI4z4bzVOa0rWclh5zK49DUOmtTHzTlP5H6f2OrL4Q3qeqqpzfpt4o1PrqppxNQ4bqxqkm4vjZZT/wC0l4mDtLprmm8zClMBahCvDJPqQVAKUdxBOQbcgLUn1czl8DMJ4GPg04uG2nVTXT1LyrG8xjfRUOt4tNCSluqySW7f3X+48AemDifU+aeu8w+c2LqWaxdJ13X6tI0HBrxavocPT8gnhfSUUT0p4mK66nVEuFews39jkEsOmlWd/kappuFSSdjVO4TSdCbmWfHjYNFdFVNd1Umojs9z5W4PjruiaiukP4r/ACKXLXnxRx/pWR+i0TjfAqzKqopiinPYbSxqXGzaaq/ScG8Oaa1eJtJ31/Ep5L1c3fTPrmJkcl9Nq/ClX4+yFVNLdXThprGo+/Dbf+CdC2JTVS5rUVTENfxF+lt27Ufg1c7cN08Vci9WzLSop/HmlYddW7+zmKKV84qj3O1ChKE1H3HraemHm9n+SHPLhPmXlcWpYWl5+j8NoX/fcpX9TGpfn6jb/wAE9jvRNZyWuaRk9Y0/NU42Vz2BRmcviU3VeHXSqqWvmmgj+jK8mVuVN93JqEBVbHwZn+x/ej5q3CPrZmpqj76f5QOPHoYpVPLHiu/+6JxL/ljOR7rd1Bxs9C+K6uWnF1Le3MPiX/Kmck1ReWBU0xdmqlbcpvBNJgcdvWd6VuHvVFyuzPDmYow8rxFpqqzOhah03wMeL0VP9pXEP7joA404N4h4C4p1Tg/inTcbIarpOYry2Zy+LTFVNdLc/daU+6PaExqepdPlNbnXz8Tb0V0c1uHcbnXy60b6Ti7Q8vOp5XL0vr1LKUv7SSs8WhbQpa3kDpmwanRWqlSnDmGpTO074XPrfw8t+C+mrmXnunCqlcL6jj4y6aWnfJ11PzM0P2a8HVriYX4PW6XTFVNmqpmZ8dvkz7Gm5/NZDN4OeyeaxcDHytaxcHEw6ororTUVUvs1Ca+RKsj2CuGsyq/XZxrh7NcutMbX/wDeYm5yJoqdVosjrQ+Gbz74o9QnPPijifjSiirWdL4A07SM1maYX4XVg5pKnGqSsqmqrx3OzGmmKU6fBYVpUwjLlMZfkJYQzaCpQCtgP43FvD2l8VaBqPDesZXDzGR1XK42TzOHWpVeFiUumpP7n/Eetx6gOVmoclubvFPLbUcKuivRdQxMHBdX5+Xb6sKtPunQ6T2W8RJptqTqf+MlyOWBqvDfPjSMpFOcw1omrummF9JTNWBiP50t0/cB1h4GKqK5qo601DXlHe/8MTnf/VW9N2naNqGcePrHBeN+JM111TW8FUzgVv26IX3HQ9Dw6pOaHwtOeWPys9RGU4X1DPvD0TjnC/FGZpcdNOZX1svXdSnPVTbee8Ad6aahXJpHx03oTcTPY+RN7ABQ/BqyuSkCWwNGjLdwGEjGPU6cN1UqakvqryzUt9z+Rxdq9OgcN6nrtdfTTpuSzGcqfth4dVX+YDpF+KT6gNU5p8/85wRk9QdXD/A6enYGBQ/2OrNu+Pi+7bap/wAE4W0vqxL2T8H93jfXczxNxVq/EOex6sbG1TO42crrq3qeJW6pt8z+Hh0PEa6bNAd4fwm+U+V4L9NeW4xxsrVhahxlnsTUK6qkpryuG3RgKfELq+ZzfhU3R4x9M/CmDwTyD5d8M4KSWS4Z06hpft3g011P76qmzyfVsAbl9mxJ3GEAdTGXEk0oPz3GvG/D/L/hjP8AFvE+dWT03TqKcTHxmpia1TSku7dVVNKXlgfoUTUs+DLY309CxlUmq1KUbHzvaQOvb4zTn0/cLv8A4T0fzFR0xPdHc98ZpJenvhtx9niaiP3io6YXugOc/wAHpT6rMx7cL5//AKWEd3uDbDpXsjpD+Dzb1V5l/wDBfP8A/Twju7w56KYfZAfIYfcW2u5KACHF2KS7sYk+PErVG7gD5FHYKqoPo5HWMhqGPmsvkdQy+PiZLF+hzFGFiKqrBxIVXRWl9mqGnDvDR9+OpJtdgOOnxAH/ANyXzMX/AJmf85QevL4+R7DPxArekrmW/wDzM/5yg9eitJNJeEB5Y9Jz6fUjy1q/4Uaf/OHsj4Tnqts3/Ketx6Tr+pLlqnt+U+n/AM4eyNg7VfN/ygfJ1NoFdjCsMIC6UEXg0Yrq6QFqAUo+qtQytWf/ABd+F4bzP0f0/wBB109f0cx1dO8TafJ9x3QB1eTx1z/5j4XKvlNxJxvvmdPyVVOSoW+Lm8RrDwaEu7eJVSeQ8RNUyt/Hk4t89NRzPNj1Ict+QGRreLo2hurjvijoSdP0eXfTksGt7/Wxm6om8KZA8p+m3ldh8q+TfDnC+M3VquJl6tR1rHbmrH1LNVPHzVdT7t4tdS+SSPKS6kZy9CowqYphxf39z5QMttnx4tPXTDhrwfLCKEB1VfGP5FVTw1z20rJp0NLQ9Xropun9rAxKv0OmTqxxEqareT2TfU/ysyXOXkfxfy+zWDTiV6lpuJ+Ctr7GZoXXhVL36lH3nreazkczpepZvTM7gvCzGUx8TAxcN70V01NVJ/Jpgc7fhG87aOCeeWa5YatnPodO42y7w8vS6opeewl1UPwnVQql+g7qMKp10Uuql0trY9XzgTifVeC+MNF4v0XMVYOf0TP4GoZeqlw+vCrVaX39MR3mD2UuTfMHIc1eW/D3MLS8ZYmX17TsHOqNqaqqfrUf4NSqQH7XpRdKJz2L5gELyVO4widtgCrsTbYTJAMKJJblLJbgaCrYQq2BFbyDXuBR3AokoixEBFHsRpbAZ23I00rSDjsArYnsZlmnsB+E50cq+F+c3LzWOXXF+SozGmaxgPCrlXwq96MWn91S4a+R69vqS9PnGPpw5oaly94ty1bpwKniafnuhrDzuWqf1MWl7NxCaWzseyW6ertJ4V9T/pb5depzgfE4X4zybwM/l6HVpeq4CX4Rkcb9tS/zqX3pdmvcD1++UXMziDlBzI4f5j8OZrFwM9oGews1QqK4+koVS+kw2vFVPUn8z2MOS/NfhfnXy70PmRwjnacfTdZy9OLSlUm8LE2rwqluqqavJ0H+pH0dc5PTXruNl+M9ExsxolWJ0ZPXMthurKZij82alP0dUW6au6PI3oT9berelfirE0TianNahwHrONT+MMpTW+vJ12X4ThJ91+dSvtJWuB300pTZqwyluz8dy45qcD81eF8rxjwHxHk9X0nN0qqjMZfEpapb/MrSf1al3TP1qf0iVVN15A+SzM1Up7Bem3+c+OrM00VOipQ0pd9l5YHWx8a6qlctuXNNNSf+nuamH/8Aw6OolRLnydhHxavUlwrzY400HlXwTqWBqOR4Nqx8bP5zBc4eJnsSKXh0VbVKimlS1N3B19V5XHw6l9JhVUz5QHZZ8Exf9vPNBpf7TZH+fqO3OJukdR/wTKasPjjmhh10umr8UZFw1/5es7cqVFKXsAR1dogoS3Zoy3TF3YDDqipKJlnSx8Yuhv1GaPvP5NZe3/rcVHdHj42FTQ+mpNw2oe50Q/FB5qaLzK9Umq08O53CzeS4fyODo/02DV1UPFobqxEmrOKm0Bw+h+Dt0+Cnbg3mM2v9tsp/MM6j6MOtXdFUb7HZx8GHmZo+ncR8a8sdQzVGFn9YwsDU9Poqs8Z4VDpxKafLVN48JgdtPU3sirpUWM4OLh4iXS5cbwbbmwHGz1zenDJeo3khqugZbT6K+JNIT1LQcwqfr05mim+FP7XEpmn5wevvntPzWm5vHyebwMTCx8viVYeLRXS06KqXDTT2adj2masKU0nDfdHSb8Vb01Ucqubq5pcM6Y8Hh7jeqrFxVh0xRl9RS/ZaLWSrX1kgOGfAfG2vcAcYaTxnwxqFeS1XRs1RnMpmKX9nEpcqfZ7P2bPYi9MnPHQ/ULyf0LmXouLR9Jn6Hg5/L01JvLZyhU/TYVtob6l7VI9btUVp2T8bHMX4dfrDq9NfMDG4e40zuNTwLxPiYdGftU1kcZSqMzSuyUtVeU14A73aUlSNmfzNB4h0jiPRsnrmi6jgZ7I57DpxctmcGtVUY1FV1VS+6aP6VLTSq7O6AbIG6W0upBW1En87VtY07RdNzOrapncLKZPKYNeYx8fGqVOHhYdKbdVTeyQHHL4hXPV8ifTjxBqmnahTga5xBh1aLpK6l1fSYy6a8Slbvoo6nbaUeRPSxwllOCPT9y+4eyCpqwsDh3JYtVbpviYmLhU4tVT9263J07fEQ9V//ZKc16NL4Yzz/IrhdVZTS6rxmsV1fsuaa99l7Uo7cPRvzX4d5p+nbgriDR89gYjymj5XTM9hYdfU8tmcDCpw6qK/DfSmp8gedXDJWt/GYVSlRfuLbbAaoZhpzZG4YqyuB9TUsllc9kcfK53LrGy+PhVYWLhOmVXRUoqpjvKcHrl+rjlFi8j+fvGPL9YVX4Jks/XjZGupNdeWxm8TCa82bX3HscYuYpobdU9K9rt+y7nRX8VrXdE1v1W6rg6PmsHHxshpuRymf+ic9GZooq6qH7pVJMDh1gYjVe8ReJifP8Unef8AC655rm56c8jwxqecdeucDYz0fMddXVXXl468vifLofR86GdFnTVKhM5X/Dv9TuU9N3OjCxOKc3XgcKcTUrTtXqUunATf7HjtLtRU3L8VMDvzoUUJpGpXlH8/TtXyGq6fgalpmZozGSzGFTi4GPgvroxMOpSqqWvtJrwfcaaUtAaqvtc+vmbYbdVkou/mfKsSmiaqrKDxl6jedPCfI7lNr3MDibUMLLU5LJ4qyWHiVQ8zmqqGsPCoX5zdTW2wHjP0F5jBxuW3Gbw8aiulcxuI3KqTUPMJnJ7Y6t/hHeofS81qfF/KDiTUacDU9a1OviPSacau+YxMSmMxg0z3mlVRvc7Q3j4VTdNNUtbpXj5gfMFRmiqbeTUwAKmTOLRTXQ6HSmmmmoNy3sEMDpl+J76Lnys4hzPPDl7paXCuuY9L1TKYFDjTc5U/tx2w8T9Cdjr3qpqps6WltdHtBcbcG8PcecL6lwlxVpeFqGlapl6stmsviJNV4bX8qd0+zPX69Y3ph4i9MfNPN8L5vBx8bh7P115rQtRroinMZWbUN7ddEw194HKD4J0/1XeYzvH5M4P+VUHcNTsjp++ClR0c2OYydmuHMD/KqDt+w3KU+AHp7itxlMEnIE14QQ/BqYMtubAVSnZSeIvVHyX0/ntyN4s5b5vApeZ1HI14mn4rpn6LOYc14FXt9dKl+zZ5dpmZDHVTofTvaP0gerXrmm5vR9SzWk57BqwszlMevAxqKlDprpbpqUPxUqj5OG9Y1Hh/WMnrek49WDncjmMPM4FdLadOJRUqqX+lfxnKb4m3I+rlD6ltU1HTsn9DonGGH+Osi6V9SnEqcY9C+Vd4/dHGXgfhfUuNuK9J4R0bBqxM9rGcwclgKnd1YlSpX8rf3Aext6bOa2W528kuEeZWVqirW9Ow8TMU/tczR+x46Xt9JTV+lHlHp9z8Vyi5d6Tys5bcN8vtDwaaMtoGm4OQUKFXXRT9ev51V9VT+Z+1WwCRmpwKnuAhCEgPjf1VH8Z4t9TuO8D0/cxMSnGeHVTw1qLVSqhr9hq7nlR9HTLaS8nG74gPMvSeXnpX47zWdzGFhZjVtOxNJyNNbirFxsb6vTSu9pA9fDH+1Sv3FP8AIbyn9kX/ABqf5T4cWp9X3JHz5FOrFpp3brpj9IHs6csen+p9wurf6iZD/J6D9R03Py/Lj6PC4A4Ypqqp6qdFyK+0t1l6D9J+E4K3xaP/AGkBvpg0mkrszTjYdSbprTS8MxXXTLc2SuwPlbSUvY4C/FG5yfiLQOBOTmk6jTVnOLOIshnNQwqKlLyOXzGHVTZXirG+ja8qlnKnnnz/AOXPILgjN8Y8wtawMrlqaKvwbLPESxs5XFsPCp3bbtPY6LOY3P7ib1IepfI8yOJMR4X4VrWTwclk6XNGUylOPR9HhLtMJNvuwPYU06prApUbR/Ij7tNTmI7H19OoX4Pf2/kPlqrWHWuqpLxcDr8+M059PnDN/wD8z0fzFZ0x2O3f4z3HOj4XLjgjl/Rm8OrVM3q+PqOJgT9ejAownSq2uydVUL5HUVVSqdwOdPwecOfVRm6n24Wz/wD08E7tsCPo6VM2X8h0jfB7rrfqpzdNHfhbP/8ATwju2oqpw6KZqST8uAPnMreAWYwn+fT+lC68OldTqV7gMqnfbyfmeZXGmi8u+CNa451/NYGBp+h5HHz2ZqxcRUJ0UUNwm3EurpS93B/ezuby+Xy+Ji4+NThUYdLrrqqapVNKu229l7nUB8TX1zabzOzmHyH5VaxRmuHMhmOvW9Qy9c0Z7MUP6uBRUvtYdDmX3fyA5k/Db4oz/MflBxVzU1R1fhnGPG+q6jiz+anTh0UJeyoVK+aZy9prmlHEj4W+lY2mejrhF4yoSz2Z1DOUKlfm15ir9TOWr6aXDaXiXAHHj1/f7ErmX/cV/wA5QevNifm/I7+fiTcZ6Zwt6R+NqNQzOHh42tYOFpeToqcPExq8SltLzFNLOgjEw6U30tuHb5AeWPSao9SXLVv/AMZ8h/OHsi4f5/zf8p63XpQrpXqQ5ay//wAz5B/84eyFRVSpbqX2m7uO4Hzp2UoW01Y+H8Jwm+n6Snx9pHyLEwtliUt+zA12Pq57GwcHCqxMXGpw1TS26m7JK7n5JN/cfLi5nBw4VVUVVOKVF2/kdevxLfXNpHL3hbUeSHLDW8HN8V6xgvLavmstiz+LMs3FVHUrLFq2iZSA/Y+kjnfXz/8AVlzo4xymLXiaFoeUyPD+iu/Q8DDxcSa1714k1fL5HNqjESpbqahd2zrD+CrknmOHeZms1Xf4x0/A6m5dsPFqX8p2d4leFhUuqVC3jsB9PX9VyGjaRmtV1PNYeWyeTwq8fMYtdappowqKXVW23ZWTOJHoP1l85eKObvqQzcVflRxF+J9MausPTMmow6aX7uqbHjv4pnq60jl3wBmORPB2sN8WcS4ao1L6Gtf6AyLvV1xdV4kpJftWzfwc+Y+j6ryN4g4Epx8GjUNE1vFzleC6vrrL41NDprjx1TTPlAdg2HNK6emyN28gqk9ihgTSXcU7GWmO6sB8GbVVSVFKlPe23h/xHQz8THkjhcoPUxrea0zIVYGkcXUU69lIofRTiYj/AGeidrYk/pXk766qqKGlW0m9vc6pvjVPS3qXLivrwnnlhagqof13hKuh0yvCqTX3AdXNL6Kkp7q53A/B255PiTl9rnJXWM2nm+GMZ6lp3VXd5PGa+kpXtTXHy6vc6fF9Z7T/APsedPR1z/8A+xz568P8fZl1vSlifgWrYSbivK4kU1uO7ptV9wWvYvbTVmhWx/G4Z4j0XivRMlxBw7qGHn9M1DAozOVzOFV1U42HUpVSaP7MpIIKnG3cU7GalLFW3AqXdyoJ7jKZl+wEat7GRScgL2MuYZqYBtQBdPuU2gpYARQyNJqAMqX2FOOxT2HpQA3IDbuENbgMLyN3aDIptsBSgnSqt0TcBLiQP5uu8N6HxJpmZ0bXtLyuoZDOYbwsfK5rCpxcHEpahqqiqzOEPOr4SfIXmDj5nVOX2pZ7gPUsZVOmjK4KzOSVbmG8Gp0tKf2ta9oOd8tq4dFLs1Ke4HUjwt8P313emribM67yJ5laDnMvVUpowNQryizKW30uWxaHh/8A659zkTw1z7+InwthYWT4/wDSXkOKcai1Wb0jXMPLPES7tJ1pP3g5zVUYbS6qVbYz9DhP83q/414/SBxExvUn6z9VyteHofoaxshmWopxdV4zwFhUvy1Tg0t/pR4v475V/Eu9RuXeh8R8V8E8reHc6oxsrpGfxa8eqneKqqKaqqvH26TsLowKKPsUx3hNpfo2N9FLu0B14ctPg68ntCWBm+afHOucV53fEwcrhU5HKt+HFVdbc3nqRyF0/wBAHpK07RKtHweSXD2NRVT0PGx8GrEx2vP0jq6p9zkS6KYuicNQgOMPpq9EnDHpd5q8acYcAa1i1cOcV6dl8tg6XmKG8XJYuHi1VOMRv69DTUTDXucnqK1VSmkDSdU9/ItdKhT97A09jFVLqUbG0/JTOwHgrn/yP5u84MHMaJwz6hM9wToWawvosXKadomHXj1JqKk8w8RVQ/CS73c24Z4nwTtKx63iV8/89V1Xbq4fw3U33bbx5bb8naA6VU5vJd4kDq5xPglaP1Kmnn7m1/8A4/h/0x/a4S+DrmeCdeyfE/DHqS1fS9V0/EWNls5lNDowsTCr8prH2ezWzTaZ2VVUJ1TL/SMpAeO+UXBnNfgrI4+Q5k82cHjilpLLY70OjIY9D7vEqoxKliN/8Wk8hpNPYYvMGwI8SepP088MepTlZqnLLinEqy1GbdONlM7RhqvEymYpf1cWlNqfDUqTyzMWCm3cDq+p+CVozq+vz6zjURH5P4f9Mar+CZodMVUc+s5S6b//AIfw3P8Azx2gtSjNMJsDhpyE9EfOf09ZejSeBPVfn69FpxVW9K1Hh2jM5ZKZaopqx5w5velnMbLYeZw8rg0ZrGpxsejDpWLiU09KrrSu0pcJu8SfLCTsKA+LMYeNi5fEowK6aMV0tUVVU9Spq7Nrup7HDrn96LefnqBy2NovFnqsryeg4tbq/FOm8NLL5eqibU4nTj9Vf3uH4OZdURcx00NQqV+gDq5p+CZg1y8X1AVeLcOL+nPInJz4aPNnkFq+NqvKn1Z57R6swqacfA/JxYmXx0v2+E8fpfzszsC6Utkl9wqinf8AzID8ty90bmDomh05LmHxlp3Emo04jazmT0r8ApdEWpeH9JXf3n7j9Sa6V8/mDUAKck1IJwXUwPEnO7lrzo4/y6yHLLnPleA8tiYNWHmMSnQlnc1XU/zqMWrFp6LeKX8zgtqfwX9R1vUsxq+t+pHMZ7O5zGrzGZzONw/1YmLiVOaqqqnj3bO0NJTLSb+QvDoqUOlfoA6uKPgk5Fr6/P3Gb9uH6f6Y1T8ErI0tNc/cezn/APD9N/Z/s23sdoaoppbhL9AwvAHFj01+kvm96c8PI6FlfUjj8Q8K5TE6noupaBTUqKO9OBi/TOrB+5NexylqbaaXc+RKxhJTuB475taRzo1TSsLJcnuJuF9FzddVX4Rj63kMbNUqmPq/R04ddKTmHdNbnBXm/wDDY9VvPzWadX5p+qPR9X+hqdWWy9Wm49OXy8/+DwlV00nZhVTRUoaT9mfH9Fht/Yp/9lAdUeifBq5q8Oajlta0X1CaNkNRyeIsbL5rLabmKMTCxFtXTUq01V/KcxuUvKv1n8C5rTcjxjz94R4s0bL4uHTmac1oGLRm68FNKrpxacRLq6Zh1J33OS6ooShUUr5JCqaVfpX6AClVpTVBpt/MWpUyW23cAVXaDUryZd3JReZAzWnVNN1Pc8N+qj04cJ+pXlTqHAfEFOHg55f6J0jUHhp15POU0vprn9q5ipSpTZ5oakxVRTifVrUr/wCkB1V/Ce5bcVcqPUhzd4E4z0urT9V0fRcLLZjCctVNZqmK6XF6KkpT8M7VY+qoVz85l+X3CmQ43zfMTJaVh4Ov5/IYem5rN0KKsbAor66VV5affwfo6FG4EhdRfVkelAZlj0+5O33gnCgBc9grc0tebGjIHCH4rPJHD5kenfE40yeU69U4FzP4yprop+s8pX9XMU/KOmr/AAThb8JbkbTx/wA+czzF1TLqrSeBMqsxhOvD6qcTPY31cFTO9NPVVs+3zO5vinh3S+LtA1DhrW8rTmMhqmWxMnmcKpJqvDrpdNSh+zPCXoz9MeU9L3LXP8HfTYOYzuoaxmc/jZjDX28Pq6cBT+5w1T98gef8Gj6KimneEfJ1exJWu2ADN5guprtICnAF1ewNk7k04sB4+5t6lzlyemZenk3wnwvq+oYlVVOLVr2sY2RwsBRapLCwcR4nymn5nXf6kPRV8Qn1N61g6jzD4y5d/gWTqnJaXk9WzGFlct7qn6B9VV/tNtnah00tTUp+Y9FG/Sl9wHSLV8Hf1Wuavxvy/wDu1jH/AOrm8t8Hz1XYVaxaNV5f9Saa/wBOMxaH/wDyx3a1ql26VAU4WFv9HT+gDitw7nPiD6Joem6LXy/5KZinTspg5VYr4k1Kh1rDoVPVCy9piYP6NWvfEEf9j5c8k59+JtT/AKA5NLBwqbqlD04fhAcYK+IfiFqy5b8kk/75dT/oD8zxdR8TriHIYmS4ew+SvDlWKoeNg6jncxi0+9LxMFpfoZzDqw8N/m0/oQdNNNlSkB1A80vhtevHm9xBXxPzG5hcIa/qFbbprzWu47pwk+2HR+DqmheyR+b4N+El6pOHuK9I1vO6hwNVl8jqGXzOL9Hq+M6uijEpqcJ4Clwn3R3SqmipXpTZPDoiyj7wPgyFLw8FUVtdS3hyvH+Y8ec7dR585HR8vh8ieG+EdR1LG66cbH4i1PHy2Fltuh04eFhVPFlzKdVMR3PJVNKGqimpt1KZUAdP/OT4cPrs578cZrj3mPxbwDn9UzCVCVOr49GFgYa2w8Oj8HimlH4Sv4PHqrbn8a8v/wCGcf8A6ud3LwsNXal+7J0UP81AdVXpT9BHrH9LPMrE5laDgcrtZzGJpuPptWWz2uZyjD6MR0t1J4eXmU6F7bnL6rX/AF+9MYXLjkpCUW4n1P8A6ucmFTQlEL7yeHhVb0Uv7gOML4h+IMm3/U15LNf30an/ANXPhzHEPxEMTBqpyfLrklg4kOK6+I9SrSfa30KOUbw8KI6KY+QLDw5tT/GwOuDnVyF+KHz00/McP69zE5d6JombToxtP0bVMxlsPFof5tdSwHXUrd2ca6/g8+qyh0Yi1rl9UqGm41jMf9WO7b6Oj9qX0dMzf9IHh30mcq+IOSfIPg3ljxS8nVqugZLEy+bqyeJVXg1YlWNXXNNVVNLdq0tux+55j57j7IcL5vMctdG0jVdeXSsvltWz9eTyrv8AWqrxKKK6rK8JX8o/UdKpsiSpS+t3cgdW/qX9GvxAfU/quXzPHPEvLnLabkU1kdJyWr5mjK4E/ndLy76q/wB0zwh/WePVa6f9WOX38MZj/q53cVUU1KGjP0VFH2V/GwOmzlp8K71b8tuPtA47yGe5cZrM6BqOBqOFg4us5lUYlWHV1dLay0qTn4tb9f1FMf1PeSf+FxPqc/xZc5LrDw6nLoTa83H6PCbh4dP6AOMNWv8AxC07cuOSTU/+Mup/0BjF174hv0b6OXHJGe3/AGy6m/4voUconh4bt0U/oBYWGrrDp/QgOAvNHgb4qHMvIY+i5Xi/lfwpkcynRWtF1LMYeN0Pen6avBqqX3QcS9R+EJ6ttRzGJns7xHwJmcxj11YuLi4ut5mqvErbvVU3l22/dndd9Fh79CH6Oh/mr9AHDL4cvpQ5n+ljhPjHReZOY0PGx9e1LK5nKvS83iY9Cw8LDqpq6nVh0w5qiI7HkP1BP1o6vms3ofILSuXmlabi4Spwta1jV8xVnJav04CwHRhtPZuqo5DvCw2o6Vv4L6OhR9VW9gOl/ir4T/rI401zOcTcT8YcFarquoY1WPms1mtdzFeJi11OW23lz9LyY+HL68OQvGOFxvy1444H0rUcNdGJTTrGPVhZjDn+x4tH4PFdPsdvippX5qNfR0ftQPEHJLU/Urj/AEmQ588J8D5RYWCvo9Q4e1jMY7xsSdnl8TApVFu6r+48wdjFVFN0ap2jwBNyScE1ARIH4rmzm+bGU4YxMTk3oPDup6/XWqKaNc1DFymWw6Y+23h4ddVUeLHWLz7+H369PUVxvi8d8xuKuXuZzjo+hy2Bgavj0YGVwZbWHh0/g9lL73cHbg0moqDpw/2qA6Rqfg8+q1UytU4Ab8LWMf8A6uYfwfvVhRV1fjDgKe3+nGN/1c7vHRRH2UZ6MOZdKA69/StyQ+IV6acplOEcTNcu+JeDcPEn8W5zXMxTi5WhtdX0OKsCUldqhyv0nYPl+t4VH0tNNNfSupUuUqu8O0qe5vpw2tl4GmmmlJU7JQgF+fAfasLZlOAFqAFuQAhlgSuwH7VidNtyUzYnMXAnuS3AgNQvAPcNhVVrgC3Nme5oDNW6GJ7lKKUANQg3J7k9wKGt2XciA1C8AmmAwwGrYztsTICl+Sl+SiRloAu7SFVPTeTbc2RmHsAI2rq4QxTizAnsZNPYyApwUTcBTSAvs+8k1bcZRnay2AVewXXdinDBJO4Cru4wvBSkEMDRlJS7AalQAPcJgUu4ygB3UgabmyMwBFLNK25SgMy/JGp8El3AEpB2NTANTdAPYlsZIDT2MLuMSMQgCX5JbkbAzU47CkkVWxkBe4LciW4Gm0kZlPY09rkoXcDJC77ABS/I9pF7GYaAidlYhhgCJy+7GGUMChpKWKViQVATfuGwJrY0lF2ANdxqS8IZQNywBNxuW9iGGAOyjuNoS8hDRAPT7hfaSIBW5owQC0piEERYU0ie4BL8kTtuVnuBGklGyKlJbCAQl2BuexOwAKcE2UMIgC33IZaUIoYB0xciICIhhgEvyUvyUNlEAUN9zUKIakz79xmrwAuwfasTqW0kgJ27gXdmlsBm63FN+RlE3CAKd2T3JNDMgSSMmzLmLoCW4vYE4ZO9wJLvIvtBlKboqAF7gT+0USBERAaexk02oMgaheAdLmzgBlqwB0vyRLc2BmknuOzcg6vAAK3JJNDCQCFWwmOwETsahBUu4ElIOw0lEsAGG+4MZaAmmgFtskkAC00PSgTb+1YAGLSXSn3HZAZGVEFFrblbyAESuxa8AZvMiKV4Y9KAyVM9UmulElACZcTdC3Bl3AW0BEBQQpSGzsBK7giSczBrpQAhlKwVUvsF+4DE3Lq9mUtDCAyRQ5hmoQBMIN7mmk1BdKAF5JO8jFoMsB3ugdhTgHcBS7i3AJ9hq2AKiVUdibklO0IA3YtNE7XQpypYAk/JOyhjZXky57gRp2Mq7NK6uANyEDF4JqADctmKpUA9wNPa4OOxNtqEAFLiEKpZJSaAOpA2gqtsFP1nDARTSQwi6UBT/GTsUfxEwLqRluWRqkAt3Qu6LpRlWAu8EXeSAh6vZhDNQvAE1IQzQTumBkjUIulAZJR3FrwADu7A7FNoFNoCdLbJqC6mW9mBJwMoGoABjdsFZjL2JLyA9SDe6JqCTgAdjTsmZdx+s7NWAIkt3BqILpScgG12TqQ1bGQNKykG5BWsahACjuPUgi8AwKqJIru7NJLcAhsdlcgb7ABX7jL2C/YCFOAv3FR3A0ZbTRSAEXaCFKQKlwoKUtgdmQE7uRTgL9iiAFuShklItwAOOyBKRagqdwAndmulGXZgRqUTZkBlPsUTsAy0AKU9zYCBGWoQsHPTcClhLZpxBkBTuLaTlhSVUQAbkS3NNwgMlLRTPY0rbgHUScuGSiWS2AqftfcaMrcQMNumpwSS3NWdTC67AK3NGWp+sAC9xRU7CBEEryD2AWpMuxGk1AB9XwLXgpXkpXkCSgHuMryUryBLYJYVew9gFEr7mRVUAT3HqRlbz7kBpNMTKtuS3YC9i7A9xTUbgSclCKV5KV5AEkye4yvKKV5AoQbv2CpX3KGBp0+AurEhleUB9HO6tk9NwXmc/mKMDDVXSniV00Kfm3B9jCxqcainEoqVVNSTpaacrzaxwV+MPmszlPTLkMXKZjFwa/ylyq6sOt0uPo67SjlfyAxasXklwBXiVOqqrhjTKqqm5bby2HdsD9+UybMu7sAK2xqFuCq7NC7IC/OZjFq6VLsjSqlwz6+fSqwKk3bpYHwafrenalVj4WUzuBiV5erpxKaMait0/NUtx9596Zh+YOtf4WmYzWLzo5+U4+ZxcWmjV6FSq63Uqf8ARWLtOx2T4bfSpXYDcIoTBzJK24C7Kx9PO6pldPwasxncxRl8KhpVV4tdNCu43bj9J9yV5R409QnKvKc6+UnFPLbN1V4dWs6fiYeWxaKnS8LHS6sGuV4rSfyA8g5PO4OfwaMxlsSmvCxFNLoqVSa+abT+5nz1fUTqRwE+FHzY1jOcD8T8gONMWtcRcudTxOnDzFT+keUxa6qaqUndqjFoqU/ukc98fGw/oZqxKaJtLaUbgfVzWu6Zks1hZLNahlsPHxfsYdeLTTVV8k3f7j79NTa+1J1kcpMXG9W3xGuJOYuFj4mY4L5WUvCyKw8RvBxsXCbwcC6fS5r+kr94OzfDhUL9IDLLezKoG4A1CPjxKqqLppJGlWnY+LOL9gqXs/5APr5LWshqGLi4GTzmXx68F9NawsWmt0v3S2Puw0dbfwrs9mcxzi5+05vOYuJ0aylSsTEbj/RGKrSdk0oDMTsKXkZXkpXkCh9jLqaTci6nNlJ8eO10Xh+UB8WVz2DmsP6XBxViUNtKql0tWe0pvbY+wkqrs6jvTB64szyW9R/GfKvmVq1VXAuscVZ+jL4+JWnRpGZrzNanqf8A3qpxN4R20ZDN4Oay2Hm8vmMLHwcWhV4eJh1qqiulqU6WrNNXT8AZ1HVcjpVNNWdzeDgLEfTR9LiU0dT8J1QfYw8ZYlKqVUpqU/KOvL4xWezWW5cctq8rmsXCdXFFdLeHW6Z/YqbWOefBVNVXCOh1VS29Oyrc/wDoaQP7y8diaSNGZhgSSYwgbkIYC0ocI/n6nren6TgVZrP5vBy+DTV0vExcWjDpT+dbSPCvq89UXDXpb5XY3F+q005zWM9U8po2nqp0vM5hqV1NXVFKiqpo4Y8t/R96h/WrgUc5PU5zV1vQdJ1x/hOl6Hk8OKqctVeiqnCqXRgUOl/V+q25lu4HZTo3G/DXEGO8vo2vadnqqbVLL5vCxWvmqa2+3g/vUQ1Mzc65eJPhH6Xw5kvxtyS5y8X6FxJln9LlcXOY1Lw6sRXpmvCSqo73ukcm/R5gepzTeWeJo3qdqyGLrunZurK5HNYOKsTMZnK0zSsTHdP1am2pT3au7gcgYRQpkpUboyBS2yDujT9gA2Zj3NADcEnJVbBSBN3gFualeSleQLpXgkoKV5CoB/ORl7kaTUbgZltQNIyvJSvIFCZQgYpqAKECTTFteUSagAqCExW7NAYNQileUXUANJBLRqV5KV5AyS3JtNymQGoRODJASlFMkaWwGZkpgXSADLFKbsFsMrygMzIpSwGncBaUGTZlq+wD2CWK2EDMsm5pNBVsCCGrk3Joy1AElIOwpwMTeQMlupHpDuBC3JJSTUAArcz1exqIuBoGpDq9jQGOmpOUa7XJuA6pWwE2mildwFKQKUh7A1HcpcbAeK+cfqT5R8h8fTcvzO4oej4mrYeJiZRLI4+Oq6aGlVLw6ao3W8Hjb+uL+k9uHzNdXy0fOf0ZyTzWlZDPVU1ZvLYWM6Z6fpMOmqE4lKV7HwLhrQk5/FWU/eKP1Acc/wCuK+k//fJq/gfOf0Yr4i/pQVlzLf8AA2d/ozkX+Tmhf2qyn7xR+ovyd0Nf7WZX94o/UBxy/rjHpR/3zKv4Gzv9GK+Ix6UHZ8yqn/ibO/0ZyN/JzQ/7V5X94o/UX5O6G/8AavKfvFH6gOOa+It6UFtzKqXz0bO/0Zf1xn0oLfmVV/A+d/ozkZ+TuhrbS8ovlgUfqD8ntE76Vlf3mj9QHHT+uK+lDdcyK/4Gzv8ARmP6416Uph8xsZ/4lzv9Gcjvye0X+1uU/wCT0fqJcP6LP+pmU/eKP1Accv64x6Uu3MbGXz0TO/0YVfEa9KScPmTX9+jZxf8Awzke+HdEq/2syn7xR+olw5oi/wBq8p/yej9QHHFfEY9J7UvmTX/A+c/ozS+It6TZ/wBcxr/FGc/ozkW+G9Dbn8V5X94o/UH5PaI/9qsp+8UfqA47P4ivpQ7czqm/7kZ1/wDwjL+Ix6Ul/umVfwPnP6M5Gfk7oaf+peV/eKP1F+Tuh/2syv7xR+oDjmviLek93fMuqf7j5z+jJ/EW9J625j4n3aLnf6M5Gfk9of8AazK/vFH6ifD2iWjSsp+8UfqA45/1xf0q/wC+NjfwLnf6Ml8RX0qOz5i4z/xLnf6M5G/k/on9rMp+8UfqB8P6LaNMyv7xR+oDjvT8RH0qdMrmRiL56NnV/wDDPky/xC/Srm8ejL4XMip4mJUqVOk5xXf/AKs5Crh/RWr6Zlf3mj9Rn8ntFpc06blJlNP6CiV/EB/Qpcr6yNTf2K3gANTJ8bTk1IpKLgcDvjEql+l/IN7flLlf5us5Yen6n/7EeX3Tt+S2lf5LhnE34x0r0v5Bf8Jsr/N1nK/091P+ojy/TW3C2lr/AN1wwPIiVXcUoCqvpUtEqpUwBNMU5Dq9iT7ADs7n1s9WlgV73p/zo+w029z4M7QvoKl+5/zoDrY+FZidXOz1A03vq+G//esU7MKfsr5HWn8K+iijnbz/AKZutWoX/veMdldNqVfsBq83ZPYFPVMi1PcD42nOwVUt0VJO7VmfLC8A6QOsXmXk8T0lfEp4d4/wqKsrwdzZw1l87VS+jCoxsWpUYk9lGIsPE/wmctvW7zeXJj02cX8XZTNfQ5/Hyz03Tm6odWZzE0Jr5U9VfslJ49+JvyZzPNP07ZviPRsu8TW+BcwtcyLwqW8VYVMLHVMeKemr/BOHHFvO/O+vLiH078gdPx68WjL4OFnuLlSm6fwrDXTiVVbSlg01P54sdrhzF+F9yXzHLP055LiPW8vVha5xvmHreZqqUVvBcrAVUqV9X60eajmPTC22PpaNpuU0vTcvp2RwaMHLZXCowMvh009KowqElRSl7JI+60krALcg6XFipvc02gDpSR8OP9bDc7JM+Zuex9fNN04VTV7NgdbHwssN/wBWrn+l21xf5VinZdQzrW+Fa+vnR6gHERra/wApxjsrjpQGXuRClIEmkj6+YU0Vfuj7HT7nx4yUJeAOoD0v+nfhH1L8Z+p7gDifBwsvmqdXWNpeo9P18hmfwrMqmteaezXhnm/0Qeobi7k/x3mvRb6ia8TA1zR8b6HhnUMzVDzeC21RgdVX2qalfDq+aeyPo/DGpofqF9SChf6srdSv/veZPOPrn9IOV9QvCWX4r4LdOmcxuF/9E6LqGG+jEx+mH9BXWmn2XTVfpfZyB4c+MUsLG5Y8tsZbflZVM7p/RKU/exz84NqpXCWiUrtp2WX/ADVJ0qepr1Q6vzq5CcE8tuZ2Bi6fzN4G4sWW1nLY2G6a81QsLpWPEWqmlKpd3ebwd0vBib4S0RqqU9OyzT8/sNIH97qVVkEXgFS924NqAMtQUtdmaakoXcDq/wDXrk8Xm168eS3JTVl/pRU8tjYuFXVNFf0uP1VyvPTR0nZhkMng6VlMPL5TBpw8DBoWHh4dKhUUK1NKS7JQkdbPxKMvqvKb1J8m/U1h4NVenadm8HK5rFw6b0VYWK8TpbvHVh1VR8jsU4S4q0XjjQNO4n4d1HCzmnapl6M7lMfCqVVGJh1qU007xMNeUBnP8xOCdLzWLp+q8W6HlMzgwsTAzGpYOHiUOE4dNVSas1ufPovGHCfEWNVleH+IdJ1HFopdddGTzuFj1U0ylLVFThSzjDzh+GryE5y8yNX5n8X6xxfhanrmNRi5nDyWo0YWDNNFNMUp0OJhdzjh8OPgnSuW3rY51cudAzObxdL4fyNeSytWZr6sR0UZqlJ1WV4YHaQtkTuFEtKVFjTS8gFuwOtU272/jNJSYxMOqraNgOPHEPr49MHDOt5/h/WOYdWDntNzOJlczh/irN1dGJRU6alKw4cNPY/nv4ivpTSvzJrj+42c/ozkTVoOkYlbrxdOy1VVTbqbwaJbffYXw9ocf6lZT95o/UBxxq+I16T1/uk1/fpGc/owXxGvSfH+uY6fnpGc/ozkY+G9Cb/1Kyv7xR+ofyd0OIWl5X94o/UBxy/rjnpO/wB87/8A1Gc/ox/rjXpQ/wB82r+Bs7/RnI1cN6JH+peV/eKP1B+Tmhf2ryv7xR+oDjk/iNelFf7pdX8D5z+jJfEa9KL/AN0ur+B85/RnI5cOaHM/irKJ/wDoKP1C+HNDe+l5T94o/UBxx/rjHpS/3y6v4Hzn9GX9cY9Kf++TifwNnP6M5G/k3oa/2ryn7xR+ofyd0T+1eV/eaP1Accf64x6UvzuZGJH9xs5/RkviM+k/83mVUvno+c/ozkd+TuiOz0vK/vFH6g/JvQv7VZP/AJPR+oDji/iN+k9b8zmv8T5z+jL+uN+kzvzMbf8AcjOf0ZyOXDehrbS8p92Xo/UX5N6F/arKf8no/UBxw/rjXpR7cyqv4Hzn9GP9ca9KD35lVv8AxNnP6M5Hfk3oP9qsp/yej9QLhzQU4WlZT94o/UBxzp+Ix6UH9nmTWvno2c/ox/ri/pRW/Myv+Bs7/RnIz8ndD/tVk/3ij9RLh3RP7VZRf+oo/UBxz/rivpTd1zKq/gbOf0Zqr4i3pTSbfMfEj20XO/0ZyL/J7Q/7V5P94o/UX5PaIv8AazKfvFH6gOOC+I16T0/9cfEXz0bOL/4Z+u5X+snkHzi4sweCOAeNatR1fHwsTGoy703M4SdFCmp9VdCS/SeX/wAndEqd9Lyv7xR+o+bL6JpWUxVj5bIZfCxEmlXRhU01JPe6UgfbpU0pqL3sUSP2VG5LZgA3YDMe4F0sQ6rTBdXsAuwb2Q7oGo7gXSyhdyTB3AelknDGUZAX2HqQTMIHKdrga6kJiNjUPyBNSDco0Y7SBpg9jQW2AEpFWcCQGW2UWku5oDEwUyNW6gn2AzCNJt2YD0+4E0kXV5Jr3ACb6tiLbY0kvAGTVJQjPewDU+wrYyaWwGVbfcupk11MVTG9wJhDfdmoXgQMywmDUIHawBLIhWwF0r3FpQXV7CBiYGWTgXC7AEsCV394rZgDuRF2AiVhp2uXcAI00oMgREQEtxaSA0nPYDK3NhC8CBwx+KVyz485r+n3JcO8veFc/r+o4fEGXzFWWyVHXWsOmitOprxdHh3gn1RfEE4N4Q0ThHT/AEcVZjA0XTcvp2Hi4zxaa8SjCopopqaTs4pR2WVYdNblpMy8DCSn6On9AHBTlj6q/XVxLzC4f4d429KGHoeg6jqGDl9Q1BPF/wBDYNVSVWJdxZHOnCqqdN1DTaj7xWFhzPRT+g+VxGyAERLYgJI+vnXU8GpUqW1C/lj+I+zTuFeHTWoaT+4DgH8Onk5zN5c83+dWs8b8HanouT1zU6MbT8fOYSpozNKzOLU3R9zRz7w01RSnvCkKKKaEkkrexrqW1gNQiYJuTQGepdylk48IKtrAfT1TS8nqenZnTs9l1jZbNYVeDj4dStXh109NafzpbRwV9CHoozXIrnjzV474j0vFpwctn8TRuF8XFoSpxMli1fS4mNR42w6PuZz3mbNGaKKKWqaaEklCSWyAqaelKmZgfYWktgAlbYiJXAu6PizKbodNKmadlvuj5unv4MVxU/bYDgV8Ojk9zL5Zc1udmq8ccHajouT1zV1j6dmM3R00ZnD/AAjFqmmN7NP7znxLPiVFCaaoplOdj5mlAAlLGIBE5XcBbg+vjquqlvD3i1pPsK6uZhO0b2A4F/D45ScxuX3Ovntr/GnCGp6NkuINWpxtPxs3g9FOZo/CMerqofdRXSc8VgU1KnqUmqcGilp9Kt7G2+lAdffxEfQnmeamJhc6OU+kOrivJYmHRq+n5ehJ6rl+pfsq/wDLUfxr5HO7hXL42U4Z0jLZnDqoxsHIZejEpqUOmpYdKaf3o/pNVVXSTNUzswGVVYrU/eSpScg7sDTdpRkU47E9pgDx3zt5J8Fc+OXWrcueONP/AAjTtSommtKcTL4yl0YuG+1VL2/Qde/D3BXr79CWYzHC3LHRcDmfy6qzFeLksvSq8Z4NLculUL6+FV8rbnaXE2ezPjxMDDqc1UUuPKA629V9W/xF+Y2Wq4Y5f+lfF4Wz2bX0f4xzWBitYPUo6lVjNUUxdzDPMPoW9G3FnIbVeIebfNvi2vW+YXGdHRqCwqnVg4NDxPpHNT+3iOpXeyg5iUYOE31JS13a2Pk+jw4h0U29gChqqmnpc0tKH7BU42Hd27EBU1RuxbnZgoXZFbsoAid9yJbgQpSMLwIBKVghb3GwgYlzIyxheAq7AUsqm0ifYAGWFTcGrFC8AYpbNSxhRsZAii8molfcFko7gAywICI0koBbgEwPVeGT3CFAC7hIKqFDECFUoluTAYQJK4S/I9L3kAVtilsiAgbciUICpU7i9xhJWMgUSaWxlbmwMt3JNyLgFuBdUO4NqHBqF4BpRsADKV2DsKUsB6qX3KUZcTYt3AC6qfIpt/IoRlWfsBsKtiTknfuBlObmpW5lbwhTUXAZRK24WexNyAyibUWMkA3aholC7k3YAF3ugSYpwTTaswAiICNJwjIzaAFtGSICNKErGTVOwBULagzVcgKWthVXkCAWpuhYJpI0BmGSauL2M9wFqboZtAJwg7yBexKO5O7kkpAnHYiaggNSmEMBb8AKae3YHuHyIBTgXsVo2MtufYBSkmvAJjS43ACW5MgNOpIym6mTUhTZgTpbewxsmM3km9gJ2UdjO7saqcqEZSgDcJmWap2M1WA02oMkQEMMClgMMku5TYptAC9jNKbuvJTe5qUuwGSt3Ji00AOdkhhvsScD1IDM1K0EMTcHYB6mUtph2kU4AIfgZaHqQNyBOpOyYBEXJOQEiIAlDEmmkkZTi4E00RqUZs3CAobQq24ylYG5AO5S07bEQE7kQwwAiSkYgAd1C3KalaCiGQCtxlGSSbAZlk05LZ3HqQA1LlBDQzYrsBlGfzmyaggJ7kUSQFCWwpvZElJJNMBgnsZcyLaaABhgabsBkluW4w1cBmCW7BuSpAmm2OyJuC6kBmUQ2asgSkCFNQTsoBWQGpRNp9w6WTUATjsEdyNb0gDfTt3F7BK7k2mgFO1gvF/JJwTcoETpTuCcCn1KQlLcBSkIhmkUIAluw9KM7MZYClBOme7JOSbSAlSkZHqYwgMk3JqEZAiVyKnb7gFblUBTIClJS1YphCkmkwMkahA6fFgAidiAhi0gU+QIU4CU9iAld3LvbYtiVkBT7ClISnsap2AzVYhq/wAwLcBbbsSSYu2xlWA10oz3GWADDJOGUskk3cCblgThVRBP2AiIgIiKHvNgNdigJZJuQBz3QxaRqaW5mfAERE9gIhSlFNPgAdlJL+UKneFsPiAFpJALqRWacABO5IgIiewpSgDtJK6F2sAERF8wIhcdgSbAncW1sDKJYERNrZEAy0aMGwMOzFKSiXPYnbbuAOzGEF+4ywJ0ph0pXQywlsCIiAXSoAZYWW4EWzkVD7E4QARFuApJj0oE0ib8ADsxkCAXHYChIgNRNwagpZTLuBJdxbjYm1SpMzIDu7j0oyMsAV2aSgIZOrsgFqTLsxlilN2BmYIWgAVZMlU2yXcYS7AZe5K7JXbnyQGulAlKK77ldAX2bIpbsKU3ZkBaSFJdjNTbsOyUAVW4OyInfcC2KYIpSAXcDUIHuBSyb7AKu7gBOyknuaSTVwMkrsmNlvuAd4F2sTjsi3QAtzVWwQxakDI9KdxVPkrIDMQMwhu+5mLwAuNw7D0sGoAlsK3CC3AW1LuCSblsrTDF0gMraQaQL7QtVAAoFZmt0AmXuKUEt2Bkh6WXSwDqjsaTlB0sHYDTajcyPSyVncAh+BS8inJNpAExYCYraAJblNyagJ9gF7gRAQ0lDADUryZe5EBEUWkogCIk4ZVVLYCB9jTTSkla4BNkMtBbsQEREBESUj0sCTS3YFUkkTuwIaQIDRli9oCJAmK2AgNSvIOAJKQFQ7snsTUbbAlIEaWxmHJptICbUbmSVy3AoT3KytItQSUgArcouDUAS+19xqV5MkAvcCSkmoAVuVQFcCIiAiIlLAuqOxXd4JqBTSQDK8hLZQxT7AZhyy6mrQNTiA3AtzUJdzJAaleScPuZSkmoAmRK9iAiJjuvkAEPSwfgClFMAqXJrpYCnKEFZXMtsCIiAjS2BOAd2BptRuZ32Iph22AmnKF9gT8k47AaTUbg9wFpoAJXYpSNkANOSW5NvsTcgNThWBwV3YmoAlsMryZIDUryD2AG4ATSagEpKLwAvYyaexmLSA9mCIgNJqNy/OCGURcCW7F7E7oGoQIW47FPcqlKBU2hsB6gbkmoABl7QOy8h1LYpYE2+wfMpgm5t3AW7QVN7h8xVlKAum8yVU7SUsJkCppi8j1exSyhgBpO3yMkAqr2JOCSQPcB6vYU5MlMAabgy7lMkBrq9ge4ClLACFqAAiTaZDLAm5JP2AUkwA10+5QilAJnp9y6vIpp7AHT7gbBpAH5rJuQnsUN7AXeQalybhGXuA9XsW7ApgCIiAglzDQrcaqU7+AJOC6vYBSTAO8lTL7DUn2CWAtQBS2QE7inAEBERAQpwBIBbnsCcCnS7C7bAEy5BttlLbNbAZptYphkTdL23AW5JOAIBb6b+Qbb7FuMsALvBRI2mwEoT3JuQqRARFLZARJPuiKptIAbaGmq+w70uQhIBbkCIDUyr2MzDhXJ33JW2AWuv2glTHcpZSwDuNvIbsXSle4FSVW4TBTIErOSNJKDIE0RT2IB6gZEBJtM0nJNqDMwBpvsZuUyaWwGSGLSAF3gnYiAiVyFbgTUANQAQtz2AluApx2JuRhA1DABagCmQFLuLU9wT7AnDcALUAaV9zL3Alc0kZaaZpuwElBP5wEsHfcDT2DtBSwmAGPNi6fcG3KGWgHZBM2KWMIBCrYQq2BAm53GV5MkBqwPcCScASSk1b2Mk1F2AuOwEru3YWAqDIzCtcoYEom429jJAat7Bf3KGKaAyQvcAIXsgNLYDK2KGxScmgMpJbk9yq3ADVvYztYYaF32AF7k9yhgBEQrawAQtJXABv7gTbiEQENMIIaIBm+5N+4EBQxTgJb3RALYEUoDVvYHHYzKECFbgQCwn3GXsEJ2YFvsV9hUIm1v3AJfkknBD1AUeQmdkLaZJwAE/Ym1I23kA6YvJC22AEmlaC3ttBEBFDdpIU0ncAiHc1K8k4Zl+wFD8FEdjSaJ7ACjuT9ghN3JxFgLfY04jsZlrYgIiICfuTLez2Kq7sBLYiiSiAIYT3YFKYE97bClIFdXgBagClvcgKGRpmXbcCIpkgK5Syl7QLjswAexUi1IGVVY04gylFmTdTUQBF3FOCbkBtHYnEdjLSa9yAilE9gVLnYBNJqNwYAae0GRlTItp9wMl0t3knHY0tgMlDGHMjKAF7k9wltyxblgKj2J7GTTaasBmWimSIChlD8CqrWGUBmH4KH4NhKAL+4Q/BqVuIA2oM3Ik4AjSiAd0Cf1UgGF5Jx2AgIiiSAhUz3A1KAQewme33gi6fcmoRdTKlXAPuFOOxVABqO5PYuwOYugKY7E3IEBC3PYoRRaQAen3BODVIErGTTcFugMilJNJIqQLp9zQNwHUwF2JMG2wAancHYIe6G/cB6vYk4AgFuQIgHp9ym5SwAW5JKSS8ilAGXYYi5VLuL2AG/YBW4NQwIJfgRn2AFdSQ2ShElIBfwETc3CB7gZ6fcSICFL3Ao92BO4tR3AgIisV+4ELUDMJE7IDJDMme4C6G3uW1h6mAERX7FfuBE7IUpB3sBEyICGF5AGqnsAi3PYBTbYElIOzg0nMlU4QAlMg7lMpErsCIWkkAERFSnuwFqO4GqtjN+wEShdiv3IBahbgLbYAREQD1Er2aAadwJqAFsAIhhRIAKcA6rkKSdwKLxIC3DABaj3D7hkJAiIgIk34IpAiIgFpeQKPdkBCqu0ANICzOzg1KJ7AZIiAnYlYXEXBXYEXaC7wQFEIluP5qJefAGg6fcOpl1MBiES2BtspYE1HcDTsgbkCm0Ako3K3celO8sAIjXSgCknuUwDuBFLV2iNNJqAKbSZmz9jUWgy6Ul82BGkrSJltPZgVQGpXkpS7gCbBtzBU3ujShqABrYBaglsBSwJ7jUBJSybVNgKE1dgUyNLcAlCggGfIqOwLcqqo2AqtzNVSdkMyQERptQZApaNJTdmSAhSlgKs7gLSRmZ2GoAIVuT2QyvIE3ASybADSurhLdhTUFK8gENXB3NVbGQImRAUIpaaIgNN2MpyrkQETIgHsit3QEAtpARAKSe5VbhD8C9wCRbhQ2BAQpIBpYE9wF7ktmAFMky7AUtERpNRuBkiICScz2GfAdTRTNwJkk0pkgkBvNmL9ymEoCZAimLkK3AuqbAaleS7AZKmqURAKvuTtsBARqFBk0tgMw0DcGml5AATkRSXdgwIiFuQAiNLYAlgT3ICFOAICd2Q07gBF3Gnc0BhkL3ABs0BIaUk3cCSkYRdyleQMkaleQqajcAlJXJPuhpa8k9wAZbGVBkC7kNJoAhNXQKJsge5ALSQCtyq3AJ7FJEBERKO7Aht4FNdmG23cClklLJWuxq2AzCZJtWREBDLCV5FdwAg7s2moAyKbkmnIRNgNNpA04v5FKAqAZRlx7kLpACcNQRK7gCVlCKYuQrcCbnswag00FW4Aae1zItz2AG/0ESGL7gBOwtQS8eQAidiAhhgaWwGdnBGnsZAiFKS6fcCTB7jC8lCb3ACFqAAiHp9yajuAFFpFq0kroASkYaGLRIgY6pcFbuTu5ggGJ2AZaWwb3AiIgIG0ja2M1U3dwIU4AgHdyge5feVwIphldQ4J3cgaTky1ApwTcgA9LAer2AmoDuLcgAvcCdyAWoAoaKAFpoBbnsAE7oVdQApwBRG4P2JuexARrpMknAD0sGoHq9gbkCIUpJuewAKqjswFP2AG5uPSwY9XsBdLJ9hbgG57AAygICIiAiFKS6fcAJKSFKQFKAa7l9km5ACXkt7FtYBcdjM+zElC7AVO49LBWcj1ewFHSrFLJuQAidlIxaZJOAJKS6WW7JqAFKAiWxp2KLyBlqBSkG5KG7TADCvAX7jtbyXT7gBPYen3BqQKlpzbYZSKbRBJSBNyScBclcDW4VOGOyMv6zQFuRRFiAr9hhLcFYer2AonYB6vYom8gLa2Zlt/cTuQF2kty7kwFQ9pJWdwd/Y0vAGd2PSxfjyH2V5AZSsEyw3uSbTA07GXUvc1M2BrpTAYRl1PybMtLwA7qWCS3Fe4OZsBdxhGYY39wNGatwl+SuwNJIGmgl9mPVNgAe0gUMCltXKKt5IpYERF3QEMsnFgQDLCG9iNKIAqU1uDbklUD3AiVjVvYGr7AUsE5dyGmPYCTcx7lLGyvAb3AJFVJbkvcnEgXV4KWApOdgMvawynsaheAaS7ASc/VJqAXlEBERAUtERARCk52C4EaWxkpYGnsZKX5ICMttOPY1D8FHlAMMWlBJqNyewGSIUvKACFq+wVSAywmSWwOewCQKYGH4AUkxcLcz1fcTvuAp3sVXkNh6ZuAK8C9wFb3ACFx2CGBTBFDICIih+AIjSSgyBS2K2ZJXuiqAJkiICK3cij2AZ8FLJRHYqvYAW5qEjM+38RS/IDUBEtwBdTdnsPuKalqBcR2AyREBEKdMXgLgUNbkRqF4AyXsjVvYy9wJKpXkrt7lL8jSAXVpGWL2K3sBkZYQyApGWSRPewFLYPeCntBQ/AD2YJu5XIDSJqLozL8lcBV9ydnYLorsCIofggIhb9gAUkzRm/uV/cAI01bYmrbAZJ7FDLcCGl9gW4u2wFV2BudyuxXiAA07orewgCUBVsL9ge1wFNNSi2cgn2QtSBSilA1BdPuAtppwCbahl0x3BWAYZLqVoLq9i6vYCSaYK+w9XsCsgFWdwqqc22FXsXT7gBEn5RARRJCl7gEPYhiLyUTeQBpyUNDMsWpAx3+409y6bzItT3AytzUoyQC4e4Km0rcUpKYsAza+4LcG3OxALaYEKU+wAalAkpgun3AZRWYR7l9kBUKwQ2DbnYZhKwFDJOGTc9iSkCbllDByn5FVW2AZJqTLmU5NJyBkh6fcHYCFbgSsBszVuXV7E3IAKai4EBS07bDS29w7wKcAaBqdim0gm53AoYRIzLgUoAE4sybZVblE3kAamyJ7R7jEXB3AUk0MpWBPsT3ABhgPV7AC3Nb27Bv7F9mwEm1ZqxJORakOr2APrJzBS4FuewASbi4pOQdh6vYBldjMttlsUd/IETtuV/BO6AnPY0oMinAFDAW57ABERARETsBESuLUdwAiIBinuHVV4IgI1KM94IBe4EQEUtbEQGk5Bx5JOAV2BqUwhMFcen3AZixmptXpFklPcA8NmnV4Jq3yMq6kBTRPyApT3ABVr9hheCiEANpok0iexJSAyjJOxAQpwBAamSlOwJwCs5A2EpmbjTuBN3gbKwNgBqEDTkFLuPV7AV0Ka7h1exRPsBNPcZ8bhPYUo7gVldmarzBsHsAJOTRlNzuL2AokTEvyPWlZgLS3MjMsWlAGSIgNLYulEtgTcgKUA9wu3Ek007sCdyF7gAuOzKWA9mBS3YV48GF3NoCdkHUxbhSzPUnsgHqYq6MlLAiIgFWTCZkhpSjYCbhICe5AScD1MkpJKHDAV5CWaBpRsBlWcyMzuBAKnshalSwTSRQ33ACTg00oMgaTkHuS3J7gBpKDPUvBS/IC204Jpu4FL8gMWA0tjL3AUpJqCSb2ZT02dwAluVN2S3AelK8k47DVsZA0lKKErhDizJT3YB3k0Ze5S/IDVuUsBhgLa2BqBaW4T5Az3F2YJpiBU33NdKM7bCnG4FtsDci53ABlgaSUbGUA9PkYRJPuyafZgZqtvsRPwyW4FE7C+yGyMym3ACnAwncyaWwGVdi1AFDdpAhSkIgU0gHpRk09jIET6ndEUsC2uSqdThkQGkoCrcaQq3Akk0BNtKzIC7yLUAKfkAhxKFJk34CX5AXT4KI3CX5LfcCt2JWIk1MQArcWpJ7AtwHpQTFibuAC23YNlBEBCnAF0z3Aepk22Gw9gKl9jRmncm7gT3AiAiIgIi6Z7kqXO4C47MqdwIBq3AZm3cUoQAlCuSUhuKpa7gNkDq8E0+4AX1p2NgtidgJqQqshTkKtgRJOSe7NGHdgSTlkUwQDD3F3QSoBvstgIiICNPYyLq8AENCnYJbICIlcYYFLe+xOOxTaAAiadSIZQE2nZMoZWXkU5AzEGk0lcHuHeGA2/NvIXRU2Hd2AJb3FNIC3A1KfcFuSpaYALSqGLgnA9SAG+yKGSV5FgZUdxpmXJNQScALSZStpLqRlbsBbUAUTYYYBCe5NUxAx7oAFOESq8gQC3OwpxZmVBfMB6nJVX2AenyBJwDfk04XYxUpdgEiIBThknADACroGmTlKEUoAIndkBGmpSMjKAW1BkUpJqAAhSkHYDW6Mwxpci9gMlCe4PdGn2+QAadXgyQFbfuKaQEAtpgMNgBFKK3cnEqAIhhsulgDbbIWmgAkoIiAYp8glSu5K49LAo8CnFmG25RNwGUTagyUWkB7MyhLvIFDQ28k3JQwAiIChmkCaSH3AnsEMZRJpuAMjDKLwLapVwBuWBEBFHch/NQEk9xm0oJUQU2Amu4SkUyKUgAuaVZAxbWwBCd2UJbEQGk0lcTKUq4ygJ7AqbuRakpgA2sit5GzuEAUMHNPYk3Nx3sgJNE9yaaABhlDGUTcAEMDXUjLuwIiGIuBJeScJCnIVqzAW3sgi25PcVDYGVdwPT7k0ldEquzAPmQu7uLSgASkun3LaIFOQDp9wVxfVNmAE7FDiUL2kJaApcQPT7gKbAun3Lp9ybclLAUoMvc0nJl7gMt2FKChE3AE32MlMkA9PuVO5SwmANdPuGzFOQe4F1Mmo7gMsCSkGocCp7E3IDMK1yZlW2Gltq4E3IEK2YAREBbD1MotIAO+7gChMgKmWLUDTsVWwGSv2Jbi3FkAXUMeplLdghrdgLcgPZmU7gI9PuMIJYF0+5RHcpZK+4A7ELam4fIBajuAyySkAI00oJJAEttC7uAlLsXV4ArqxPcU5TBJQBKm249NokJZSwLp9yZTU3ZjHkDJJN7moRLYAagDUSUIAlomoJ7hMgKUlEME4NTKYA34FtxYyKTWwDuoYNQMKZKJAyQtQwAZgupgQC3JS0BARTaCW5ppdgMl2kYhAn/KBnqZvqfhAkm9hbiz3ABj3JJPcmktgGnYTKmLFL8gLfYyrOSuycAaV7marip7DC7gZVxagnZ2JX3ADUSoB2dgTcxIGu0A1CsTbkpYBBrZGZZpXVwCJvJNdyirsylgSU9wahwNL7E90BS1YknJPcXsBSgqApkBV0aMp3gm3IA7CrXJpQAGt0ZdhTgnESAX9iNPYyBEUwMruACm2ycdiSaYC3BluUzUSZqUT9wDebi7bCEpgZuyNSkD3ACGGUPwAERAaTXkJnsApOQC5GpQNywDq7QRLeSAicyhSclUBNSrEulKG0SaRRSAr5g5kluMwBmH4FU9x3ViWwGak5siNSmEOIAqRszMQKaQA9xW4Pco7gat7A4mwQQESFOGC3A1Ym0tid9jMQBMluQwwFxAKJuBbgT3ttBp/8UlbcG32Ap9oAn9a6ICIhUdwBbk5kiAiiBpJptgEvyRE04AXHaCfsZSaNUtXAI9jUKNiv2LsBl7kMMoYEn2iQlitwe4EQwwAjSagzDZALin7wJ3iCTh3Ail+RYAN/cr+4pqClAS2uUpbsmpJpPcCt7GSagtgIl7EKcAXTJOqFCGUENgKc9ic9gShjMAS9we5Nywm8Aat7AkvIEBqE9jLV4Gkqn43ADSdtzN4JbQBqUZIgI02t9whkk0rgSiZGzMlMAasZe4w3cAIiKJAuxql2UsIZQwGU/AOOxQkgAiIgKCavZjf7h+qAdmCkXfYknIFf3Jb3JtyKvdgTtsg6n+1f6B6lMFMgZmTTajcGryAEQrcHuAqAe5FD3Aru0lPYu0kBEUNkBUu1xTXgoYAat7A48oIKKe4C+wyggNtgNBUhUfeVWwE9gi0iw7QwAr+BhdhWwBMQJQlILcCahzO5LYqhp2AOn3Lq9ibYQwJ3FKSSkUoAy7Cl3knuK2AG+wFU7kBERALfsFxagE4A0hCkG2mA9PuTcBLJz3Am5Ahi0gUrwMWgyNLbAWrQHT7mgbgDN5iBavBT3FruAfZuW/3FvZku6AL+DS2KysHUBRFwVnIttklIE3IC1AAVNrGmkZW41KUBNQAtQAFDHp9yll1MC+yKchM7io7AZe4pN9xhAn2AogIU+DVWxmJAZixdXsSphRcmkBdXsU22DcUvIARqyMvcBbnsCFpJABpNfIHuEEBE7uRUMelAG/3FZFtsW92ACtySmSdNrATbFbBD2ZbWQFVcN4LdmoQA1AGqtjIEPV7AQC39bYm5DdyQEShXgiAen3JR3KWCAX7AXcgIlYiAhS9w7EgNLYJm0FLQALUALcgA9XsG7KGS3Aen3JythdkEgUtbk6o7FKe4O4C3PYyxV2ahIDM+wpT3J3dilqwFPYChti0kgJOC6vYOxIBleCnptEgM3kAjvIpW3JKXcY7AUSjMM1KVhAy17gLUABdoFOFEFH6QAd/Yo9yaSQS1dATUdyKW7sgNPYFuUsE4AYlu5ReCTgpvIEvDZdPuDuam8ASUBUzRmpAL2JXVxCUBNeDN1aSIBQvYytzTurACvuLsrGZaFNvsApIzLGH4KbQADLgGQEroU+0CmkoZPYCaUbGSaa7GldAZIiA09jIw1eCjv3Aadge4JM0tgBdyV3cBThgMLwD3GfBl73AiKmzuLbbhAS3AellDfYANPYlsUoDI0jKYNp7ATqScNAaTUE2gMjTuSdvcnT3QC9jJQ0MqAFpErq4KmEStuBVANJoDBGm0EMANU7GYgobA2YIqruUBDSVO5oAbi5mWxe5W8gS3NAmoJuACrcBuwgBW5l7o06rXACIvctwLa49c2RS9i6WACvsjZFKAyKqTcFu7BHkDT2MlCWwwwLsXV7AQCru4PcbvsEMCNQoMjLAFsRWdmNohAXYFUouiRAQ07gtzVWwA0pViq2A0nFmBlfWo+8hae4ARFEjDACNLYyArcqSlsoYE9wI1KiABblUUQgAjSSjYyaTQArWYsJtAAM+wTNRJTsMMCbchLNTKMgNJNJErbk3LAKWqreAewq+w7KAGkm4MxJRAE7lL8lEmwMB3RuUDvsBMCexJOANmako2BbCnDAOwLY3KBqboAFbi2tiTUATXgNrQTvsAETbiZIVsArYqtgSaZVbAhYdLLqZS4kCagB33B2YDDHZBLFO0gZZS0ahMGoAeoGmgNK6uAQ2EdzWwdN9wKU7wxnwUIoQBD8lT3F2QLuwKrcFcd3ckku4DVtYFV5KW7AApwKcmSTgCHpZJeS6mBJwDuyICJWZOxAPUvDFNMz9xP9AGzDsKbQO4DDixOkqX2NAZhsDWxNLcDIp+Qv2FJ9wJuQVka6UELZAUsm5B2ZANIN1TYaZvKJ3qAIbNOwbSiW4E3JJwVQX7ATFJpXCKvAy3YCp3HqQXRJwBRNyhimIGIbshhxdjEXCX4AUoBbspYd5AomwtQhhIqtgBPsFuxDbuwA1KZdKDaoCqA1UCXkBSCopasCVTdwKLSaTkotAbWQE13B2GU1cnTNwKbA+pxciAhhgMsCcdkBK7NdKAEpKLwN1sS8gZZKWoIadwKID5mzDswJNkUVEBUv2NTaTMjErcB6kEMumEUsCQpyCFKABptlDNAwKrYyLc2ACi0hKNdjMJ3ASQtJIAGnuLaRkgFvwEwRAM+SidgGWgBWdxd3YBpXcC+zdjCYmZjYCsmTaB3ICFdyagqQBqBlC7IyBbkMJInHZgAppICirsA1Ju4JSbMJwwNJQD3LqYO/sBGkoMmwBuAblGjNQAKvYFualeQB22AaiheQBbmo7FaNzIC7bBMlLWykrvsBDS09g23KJ2A03AN+BSSCrcCllLJQrgAyyp7gQGoQVICA1CKJMi17gTUMDUryD3AHfcjT3RO+wAlIwgU3FbXAmk9zItOQhgUwLmq6AgLbciFJzsAKV33NJyVSlBZ99gJtyUsBXcCW4dTnciAZYpd+7MkBppPcGvALcXsBOV3CbyRAREW9wKZKWiIBlkk0pYGnD7gZlsUpKPAQ/AC9yl7JhDJgLdoe5LZkkk5kZXkDMt7kasIGU3I1bGYZARQg7mnuBSwbe5ClfYClwhTklZspXkAlNspb7g9yVgFyu4TItyAFCGWEMgFKWD3IaQBbwT3FpyFWwEKbbAgGWSnyBAaaRmYIoYDLAhW4FLA02o3MgRqnYHEGV3A03eCSsBptAZmBVXkIfgofgBbfYZTsZFbMCahhDexEBQ1ZkRU7gKc2ZNJEk5F7AZI1SX5wGSNSvJOIAKRhME4L7VwB7lLRQyhgUsiIDSSgyaWxmH4ApbKYKJ3KIAZZJSBANbtAQkpKGNO4F2BVWubMvcBexkqdrkApSMIKSe4A9xlvuK2KQK63Zl1TMGk57BVCQFDCJGZtBOl9mARBFDCX4ASJDEX3AlbcXYJb7E32gAqvsVNtyIBV2VW5JwU+wAS3JjHcAcT7kTu5BuOwDDZGlZBE3kAKJFqO5JwAQ2MMk4G7vIB9Yk4NGen3AepA2mi6fcun3ApRNpoCArk1At+xNyAGzBp7ADclDglHcp3vMgBEPT7gCsxd9idJK3YAiBhk3JJx2AreAiR6fck4AIghbkAImmiHq9gGlA9yTuU3kAdtxhjugplWArpFPkatjIFL7CpbAU4AmnIRA3Xkm5AFZmzA9XsAvYzDQ9XsTcgBFHcpm4EtzTcGSu3MgLcgQS/AGm5gBj3ACIhSkClJAT8EBMU0kBAa6kErwCU9yAhhgn3FtsBp2BpyKKUBk1srmRbkCnwBfcQEQpSCsAwyhl1exdXsBO1JQ0U3uUzaAGVEknIdXaCn2AmnIKbo0nKkO4FDKGXU09i6vYChwKUKCn2KUBTaS6kUQjIGupBN5Au4EyIVuAO25OUaakOn3AVsDc2Qp9g6fcAV3ApwINQAO7NdQW8l0+4FLdgGIuACo7gKUhDA09gSaGV5JuNrgJlq8l1exNyBQwiSbaFOAKGA9XsDuAyyleCSkmo7gKchWrMUu4VuwBDQ9TCSlPsBpORMFL8gT3HqYEA9TFqTJS/IGulGSl+TXSBkg7mlAAruBl7DC8B0+4ARMuwGldXCptKw07BUBNtgVTtsK2AO0mqb0ooQOzhAXUy6mUTcnsBdTLqZJSDsBEVO9xVVLcQBNWkDVWxQvAGYYyzQNKAMklvcVuIGVdwbMvcJfkDTsgbkluVQAREAy3YmoJVJuIHuBkjULwD2AHYiW5qF4AyRqF4JxABLA0koMgMyHc0lANKVYALYXuMJoAdSdkESSpi5pOewAqfIM06ocA6fDACNNKAW4DC2LpQmW3IALjsBAUGk7XMkBe7IZURBKIuACnA2BxNgDcYj7QC/rL5AS6Xsyh3SKElKKkAiCNQjL3AfqtlCQCru4FMbA7uZYrYnuBNIL9il+STgCumT3NJp9g/OAkyiXbYYXgG+lwA9KBqBXmQq3ABScgUvyAtJXJKQIBmLIDS2JpQwBuQGIQpKNgJbGXuaMvcBmbE1AwhAylIwmoB2dhWwF0ooi4g9gJOSdkZThi3IFN5LqYJqdh7gKck1JO2wKX3Aule5dTEytwGZsyagXbYyApwJkpdVk4gCJODTSgyBNyKXd7AQGmpLpRPYzL8gXeDXSjJXmZAboplE3sADLB33InMMDZltMepA2uyAIkhTgHdgUvYVuG4rcCauSqS3ZNySSYE2mrAPSDsApwyb7okpLpYCqrXKUZdhTiQGUJhWY9XsBNNsZSDq9gYEKcMNx6WBVEoa3GUZ+QDCexdo7lS57FMMBSgHuKcg13ACamyGGS8gTsrgkzVmTcAEtWaKGEzc11IAhU3KpqxK7uFSYF1PsRKyIBW4ymCQgJitpoZv7E0mtgAokotI07gUMoXcZSCJuBfV8jKCILpYE2/wA1SUMttyb8ABKpSrkVKhX3A1KZPdBtdjKYA1N0SV/kaM1OdgGV5JqQW5TADZBDZSvBoDMMDUzYGoACiRSklZwAFE2HpZRFwBpL7yGU2iq3AZUGW21BFS02Axa4WWxpqQ6WAEPSwSkCFNTHkmoBRMgLTbsUtFS43BgabUGYktxSi7AHZwxSTCU3MC3awFDQyimbB0sCbkU1AdLLpYF1XJ3di6WURcChhEGupA3ICmkpZSgS8kqWAxeSakQbgAuuxLun3F1JKTKu5AbrZWKW0xewK2/cCptM+TRne6HZAFlswlvcelg1AEiblyhSklS0ARIwxSgG5QEnBNywIBhmjKqUD1ICakzEGupFZgZIXuUMAItyaaaA0tiiLoJHqQGX0+Rs1YnHgZQBDA0nIPcA2NdVL7mRcdgJuR/NMmk7AEMm7WGZTM7gaUxcKhBuUA9KLpRKWgcruBNIBlhtd7ASGJdtihVbDsrAUIrIJYTICm2/YnSoKWUsCp8GjEwaTkCaTBpE25KWBJJoYSCWUsAIUkxhAURck5BzF2EwAtQUKJYTJbgaSSVgiX7FM2HYC227k7lBPYBMpwUsAGWTl9iTgU5AzEWIXuACnDGZMM0rK3cCe4pLcyMsDQNwEsJkCGWgNJKAKIQSXUmEN7MCGWidhSUAW8MnZCD2AN18gREAqlAMsWl2AN7MUoJKNyU9wKpwZ3uNW8AAwn3DYr9ikCNLYyMsBhInHcQq2AJjYpTVwIBmrwimbFLCYA1CCrcpcIJkCh+C6el2NLYzLdSh2AZsSqYQ+q4pAMqYJr+IoUyIGd37FCQuysZmQJ+xK7IlbYBdnYm2xakzDW4CkgfgpaICW5oyUtgamRM0k25AnU0SfUrgScbAa6UXSglk20wHpRNwCqvDCZAepk3IEBO6gkRALbZK+/YPmM+AFKCakk5JO4A6nAR3NdK8FCAE4Lqtbcmr2Lpi6Aupgrs1CgFuA9KCF5FuDLvuBERARq6VjKUmlPcDMt3Zp7A9zQGNjTupBpIpYAKUhDexpKALpTBqClkr7gNOxNJmU/AywAWoGEjMtgS+Qt9kVPcGoYFMGoSMsU20Boy1CJyu5TKAW1G5kiSkCHpLbcepAWxSvJlNkA1AQpSApqAbmyLpZUrpVwAhbkANLYyDbiEKAih+BSaYzIGYfgofg03BdSAyQ9LLa7AChjvdDsrgZW5puwQwSkCIYYPaAI1K8mS3A1K8g7uxdLLazAIfgYfgepCBlUpVSD3NNSHSwCGMLyMxYywNNqDIpSXSwAi3LYCFbAMNgZ7sRSkHYCIluLpbcgVIVKao9h23KbyAdC2khTvJJSBU7mjMNbBfuAvcBhsnSwJblUTTVwv3AfzQleRSlAoShgK3LuLS7B0sCe4Qx6WKsgB7IBdS2ABSJ7jeFARVMgK2CZskMgtwLsKtuSV5B7gX5wE7EAqKUTq7EqfIulASSSiQdXsUPuXSwAhaaABWxPckpDYCh+BTSdybQW7gNTXlAUKSYGpUB2BXIAak2oXcylItNAD3IiAVuTvsA0gBrsD3BbgUPwKtuPUk4CUwJ3dgGUihu4AUPwSszScgVIPcW4CJuACtwLcDUryD3LpYNQBCtwFbgL2JW3JtIG5AZ9jIppIAIiFOADZmpXkHDACLbclZi2nuA07FK8g2ogANSvJSvIQwAWEPwMoepAZh+BThE2iW4Cr3CvuaM1bAA07gtzTtsAmXuUsUpuwMj0+5NRsUsCajuSq9iV9ySQEqm+wu5E9gBoIGauwpd2BJWujI1dS2CKgNdXsUeGC3Jrp27gXT7gMsANdQPYFuXcDVOxVbGZaFX3Aur2JOBaRhz2A2nJl2L6ygXKUgXT7lEXkE3Atp0gLv3CE+4FAClIKZ3NLyZA1vbZklHcFdyVTaAndg7C3eQd9wNO1w6vYk5swe4Enc01PcFSnc0BgU47AUSApwUTcIg0tgM7Mer2JpkkmBPsA1dgAen3JOCllFpAur2MtwJReQLqaV6f4xVU9gb6vkSA09jJNsUkwJL3Lp9xiBAzLLq9ha8GYaA11IpRkoA00mjIywAer2FOTJS0AteLktxS/jKEAdV4gm7yTSVySTAHcjUIoSAp9g6vYJbFKQJVS4ganHaTLUOxSwFuexdPuBSwGl+Se5K6HpSAyVvJFtbuBERASsKU72ApcyA/ZHdAr7jEAZdhleCd9txaUAZFOAIBceSSuAywJ095Am2QEPV7AaSUAZFOAK72AW5FPsZhrcpgBhTuKUdw6e9xv3An8jMz2LqY2iWACnaYApAd2XT7hMDLAouXT7g22aAyQxeCagAIjSSAyVvJrpQNJABR4NQogkoUICZnua3M+wClIOxTBAQPY2kjNSSAU4RNyicRYG7MCW5pw+5SvJltN2Amo7lLKJGGAd7mnEdjMvaBhgBEap2AzD/bfxjNtwe5PYBp3Fr3KkpArbNk2oB7hMASGP3QFAEyIYYEtxheECTkdm2wMjTuMryTb+4A6vYCiClTAFLIiAiUSRptQBW9icR2MlHcBTmwwvBU7FKVgJtU3gle4VeCpAbE0oCpN7DskvYDJFEFEgQp3uwGGA29isZW5rvICFkJmpyrAMryTiLGUK3AHMonFhbkFE3A0o9jKFpi9gMOZRtbGZvApwBPcbJFK7g03sBLcn7FF4M/nfIDS8yKafcGUMCTvuNmEMk4YDb2K3sDcsEnMgXc1b2B32KGAPchTgZQGZfkU77g9yAXsBQ0UtKEBS/Iz7lSpVwluwGrexROzB0wScAMFb2KUENgMInHsTc2RmGgGfFhTtuZJJu4Grexl7jDCHsBCtwiDSfYCaXgyaknsBnqgpbJpyhidgAWmk7krO5SwKkqiThk3IAS3FOGXcBheCheClFMgULwDmTRAELwDjsLagzEgRDDDvAGpUBM2AVuApQFUDMg02wBbEMMW5sgMxJRApNMZSAlEdg3vME1N0WzUgMQ5bEGpJSBQg/wAIXsEMAl+RV3cuunySd2wFuA3vME2nsHsApuStJoGpAHHYBVtyam6AJfk04aMwxScgBdjTnsDU7gA2ewEnAGkoJtIk5B7gTaZNygFpJASUilAJwKcgDpYGm4Mq6kCKbilJQl3At3YnDQpLdGQGVEItgGle7AlCWxJPebMnaxJtWAXsZkk6m4aFqAAaU9wGWkBNy0TpvKFJbiBlqAGoAGGTTRSxdkAR3BO/sXeRSkB6kZqvsa6UZAkm9xSfYqdydtu4DMWZPyZdxnsBNyScD0oGoAFZi2HeDXSgCIZVTFhi8iBlSyaFuNgs9wKGAz2JpK4Ak2TUMZ9kW93sAXbNTaUEw7FKSsBOGpDexO7kpAellD8l1MpYE7MokWu5mWn8wNNrui6kUTcywNO6DpZogM9LCWaalzLB7gScFM2RQhhIAiS6WK3YgZiSW4xBQkBVbGTVWxkBTSQCkmgAWn3YO0e472Yu0AZNTCQdTJuQJJplM2RdTKncC2syTSsVW4AbCLyHUxTkAqBWY1AApxI9SMkAtyScB3JgMTcoYpqCewGRSkkk0KUASQdLJtpl1MC6WUNEm2xakAT8imi6UDpT7sCaaJOBexkDXUjP50kKSaACLvAtJICpNGU4FOQLqRknuQCn5BuWKUlswFbEl5JXQOppgLcA34JuQApfk0tjIywJpRsSq9iTmwwgMuOwqB6UHSvLAupLexN+B6V3uXSgMyKcWLpRPcB8sEyl7A7IDXUgblElJOEB/9k=',
      signature: '',
      password: 'genup1727',
      plan: '💎 Diamond Plan (₹ 1,00,000 / Lifetime)',
      amount: 100000,
      paymentId: 'pay_rzp_lifetime_granvella',
      joinDate: '2026-08-21',
      expiryDate: '2099-12-31',
      status: 'Approved'
    },
    {
      name: 'Harsh Panchal',
      studio: 'Panchal Studio Design',
      email: 'harsh@panchalstudio.com',
      phone: '+91 98250 11223',
      city: 'Ahmedabad, Gujarat',
      password: '123',
      plan: 'Pro Studio',
      joinDate: '2026-08-01',
      status: 'Approved'
    }
  ],
  leads: [
    {
      id: 'LEAD-001',
      name: 'GRENCY PATEL',
      phone: '',
      email: 'grency.patel@example.com',
      address: 'Shilaj, Ahmedabad, Flat3 11-12',
      scope: '3BHK Luxury Interior Work',
      stage: 'approved',
      date: '2026-07-19',
      quotationIds: ['GV-2026-089']
    },
    {
      id: 'LEAD-002',
      name: 'HARSH PANCHAL',
      phone: '+91 98250 11223',
      email: 'harsh.p@example.com',
      address: 'Bodakdev, Ahmedabad',
      scope: '4BHK Penthouse Renovation',
      stage: 'design',
      date: '2026-07-10',
      quotationIds: ['GV-2026-092']
    },
    {
      id: 'LEAD-003',
      name: 'ANIKET SHARMA',
      phone: '+91 98980 44556',
      email: 'aniket.s@example.com',
      address: 'Sindhu Bhavan Road, Ahmedabad',
      scope: '2BHK Modern Aesthetic Interior',
      stage: 'inquiry',
      date: '2026-08-15',
      quotationIds: []
    }
  ],
  templates: [
    {
      title: '3 BHK Full Luxury Residence',
      badge: '3 BHK LUXURY',
      desc: 'Foyer, Living, Modular Kitchen, 3 Bedrooms, Gypsum Ceilings, Asian Paints Royale & Wiring.',
      baseVal: '₹ 17.68 Lakhs'
    },
    {
      title: '2 BHK Modern Minimalist Apartment',
      badge: '2 BHK STANDARD',
      desc: 'Foyer, TV Unit, Living L-Sofa, Modular Kitchen, Master Bed, Kids Bed, False Ceilings.',
      baseVal: '₹ 11.20 Lakhs'
    },
    {
      title: '4 BHK Penthouse Royal Suite',
      badge: '4 BHK PENTHOUSE',
      desc: 'Italian Marble Panelling, Master Suite with Walk-In Wardrobe, Island Kitchen & Luxury Balcony.',
      baseVal: '₹ 28.50 Lakhs'
    },
    {
      title: 'Heritage Bungalow / Villa',
      badge: 'VILLA SPECIAL',
      desc: 'Teak Wood Accents, Double-Height Living Panelling, 4 Luxury Bedrooms, Bar Counter & Home Theatre.',
      baseVal: '₹ 42.00 Lakhs'
    },
    {
      title: 'Commercial Corporate Office Suite',
      badge: 'OFFICE / STUDIO',
      desc: 'Reception Desk, MD Cabin, 12 Workstations, Conference Room, Acoustic Panelling.',
      baseVal: '₹ 18.50 Lakhs'
    }
  ],
  quotations: [
    {
      id: 'GV-2026-089',
      leadId: 'LEAD-001',
      client: '',
      phone: '',
      address: 'Shilaj, Ahmedabad, Flat3 11-12',
      date: '2026-07-19',
      revision: 'R0',
      status: 'Approved',
      appliedCoupon: '',
      paidMilestones: [0, 1],
      sections: [
        {
          code: '1.00',
          name: 'FOYER',
          items: [
            { sr: '1.01', name: 'Shoe Rack', size: "3' x 1.2' x 3'", material: 'Laminate', amount: 13500 },
            { sr: '1.02', name: 'Safety Door', size: '1 Pc', material: 'Laminate', amount: 27000 },
            { sr: '1.03', name: 'Name Plate', size: '1 Pc', material: 'As Per Design', amount: 5500 },
            { sr: '1.04', name: 'Seating', size: "2' x 1.2'", material: 'Fabric', amount: 3600 }
          ]
        },
        {
          code: '2.00',
          name: 'LIVING ROOM',
          items: [
            { sr: '2.01', name: 'TV Unit Drawer Box', size: "6' x 1.3' x 0.8'", material: 'Laminate', amount: 18720 },
            { sr: '2.02', name: 'TV Unit Panelling', size: "6' x 6'", material: 'Laminate / Wallpaper', amount: 16200 },
            { sr: '2.03', name: 'L-Shape Sofa (3 Seater)', size: '1 Pc', material: 'Laminate / Fabric', amount: 40000 },
            { sr: '2.04', name: 'L-Shape Sofa (2 Seater)', size: '1 Pc', material: 'Laminate / Fabric', amount: 30000 },
            { sr: '2.05', name: 'Curtain Pelmet', size: '10 RFT', material: 'Paint', amount: 15000 },
            { sr: '2.06', name: 'Centre Table', size: '1 Pc', material: 'As Per Design', amount: 7500 }
          ]
        },
        {
          code: '3.00',
          name: 'KITCHEN',
          items: [
            { sr: '3.01', name: 'Under Counter Storage', size: '10 RFT', material: 'Laminate', amount: 30000 },
            { sr: '3.02', name: 'Overhead Unit', size: '10 RFT', material: 'Laminate', amount: 15000 },
            { sr: '3.03', name: 'Loft', size: '10 RFT', material: 'Laminate', amount: 12500 },
            { sr: '3.04', name: 'Store Door', size: "3' x 7'", material: 'Laminate', amount: 19950 },
            { sr: '3.05', name: 'Dining Table (4 Seater)', size: '1 Pc', material: 'Laminate', amount: 25000 },
            { sr: '3.06', name: 'Chair', size: '4 Pcs', material: 'Laminate', amount: 30000 },
            { sr: '3.07', name: 'Service Counter', size: "3.6' x 2.8'", material: 'Laminate', amount: 17640 },
            { sr: '3.08', name: 'Crockery Unit', size: "5' x 1.3' x 2.6'", material: 'Laminate', amount: 25350 }
          ]
        },
        {
          code: '4.00',
          name: 'BEDROOM 1 (MASTER)',
          items: [
            { sr: '4.01', name: 'Bed', size: "4.5' x 6.6'", material: 'Laminate', amount: 44550 },
            { sr: '4.02', name: 'Bed Back', size: "5' x 4'", material: 'Laminate / Fabric', amount: 15000 },
            { sr: '4.03', name: 'Wardrobe', size: "6' x 7'", material: 'Laminate', amount: 94500 },
            { sr: '4.04', name: 'Wardrobe Loft', size: "6' x 2'", material: 'Laminate', amount: 15000 },
            { sr: '4.05', name: 'Dressing Unit', size: '1 Pc', material: 'Laminate + Mirror', amount: 7500 },
            { sr: '4.06', name: 'Curtain Pelmet', size: '10 RFT', material: 'Paint', amount: 15000 },
            { sr: '4.07', name: 'Vanity', size: '1 Pc', material: 'Laminate', amount: 37500 },
            { sr: '4.08', name: 'Mirror', size: '1 Pc', material: 'Laminate + Mirror', amount: 10500 }
          ]
        },
        {
          code: '5.00',
          name: 'BEDROOM 2 (GUEST)',
          items: [
            { sr: '5.01', name: 'Bed', size: "6' x 6.6'", material: 'Laminate', amount: 59400 },
            { sr: '5.02', name: 'Bed Back', size: "6' x 4'", material: 'Laminate / Fabric', amount: 18000 },
            { sr: '5.03', name: 'Wardrobe', size: "6' x 7'", material: 'Laminate', amount: 94500 },
            { sr: '5.04', name: 'Wardrobe Loft', size: "6' x 2'", material: 'Laminate', amount: 15000 },
            { sr: '5.05', name: 'Curtain Pelmet', size: '10 RFT', material: 'Paint', amount: 15000 },
            { sr: '5.06', name: 'Vanity', size: '1 Pc', material: 'Laminate', amount: 37500 },
            { sr: '5.07', name: 'Mirror', size: '1 Pc', material: 'Laminate + Mirror', amount: 10500 },
            { sr: '5.08', name: 'Study Table', size: "3' x 2' x 2.6'", material: 'Laminate', amount: 11700 },
            { sr: '5.09', name: 'Overhead Unit', size: "3' x 1.3' x 1.6'", material: 'Laminate', amount: 9360 }
          ]
        },
        {
          code: '6.00',
          name: 'BEDROOM 3 (KIDS / PARENTS)',
          items: [
            { sr: '6.01', name: 'Bed', size: "6' x 6.6'", material: 'Laminate', amount: 59400 },
            { sr: '6.02', name: 'Bed Back', size: "6' x 4'", material: 'Laminate / Fabric', amount: 18000 },
            { sr: '6.03', name: 'Wardrobe', size: "6' x 7'", material: 'Laminate', amount: 94500 },
            { sr: '6.04', name: 'Wardrobe Loft', size: "6' x 2'", material: 'Laminate', amount: 15000 },
            { sr: '6.05', name: 'Dressing Unit', size: '1 Pc', material: 'Laminate + Mirror', amount: 7500 },
            { sr: '6.06', name: 'Curtain Pelmet', size: '10 RFT', material: 'Paint', amount: 15000 },
            { sr: '6.07', name: 'Study Table', size: "3' x 2' x 2.6'", material: 'Laminate', amount: 11700 },
            { sr: '6.08', name: 'Vanity', size: '1 Pc', material: 'Laminate', amount: 37500 },
            { sr: '6.09', name: 'Mirror', size: '1 Pc', material: 'Laminate + Mirror', amount: 10500 }
          ]
        },
        {
          code: '7.00',
          name: 'SERVICES (CEILING, PAINT & ELECTRICAL)',
          items: [
            { sr: '7.01', name: 'POP & Gypsum False Ceiling Work', size: '1200 Sq.Ft', material: 'Saint-Gobain Gypsum', amount: 168000 },
            { sr: '7.02', name: 'Royale Luxury Emulsion Painting', size: 'Full Flat', material: 'Asian Paints Royale', amount: 145000 },
            { sr: '7.03', name: 'Electrical Wiring & Architectural Lighting', size: 'Full Flat', material: 'Havells / Philips', amount: 115000 }
          ]
        }
      ]
    },
    {
      id: 'GV-2026-092',
      leadId: 'LEAD-002',
      client: 'HARSH PANCHAL',
      phone: '+91 98250 11223',
      address: 'Bodakdev, Ahmedabad',
      date: '2026-07-10',
      revision: 'R0',
      status: 'Pending',
      appliedCoupon: '',
      paidMilestones: [0],
      sections: [
        {
          code: '1.00',
          name: 'LIVING & DINING',
          items: [
            { sr: '1.01', name: 'Italian Marble TV Wall Panelling', size: "10' x 8'", material: 'Veneer + Marble', amount: 85000 },
            { sr: '1.02', name: 'Customized Chesterfield Sofa', size: '6 Seater', material: 'Leatherette', amount: 75000 }
          ]
        }
      ]
    }
  ],
  decorCatalog: [
    { name: 'Shoe Rack with Seating Cushion', category: 'Foyer', type: 'Per Sq.Ft', rate: 1500 },
    { name: 'Designer Safety Door with Grill & Brass Inlay', category: 'Doors', type: 'Per Piece', rate: 28000 },
    { name: 'TV Unit Back Panelling (Fluted / Charcoal / Veneer)', category: 'Living Room', type: 'Per Sq.Ft', rate: 450 },
    { name: 'Hydraulic Storage Bed with Upholstered Back', category: 'Bedroom', type: 'Per Piece', rate: 48000 },
    { name: 'Full Height Sliding Wardrobe with Loft', category: 'Wardrobe', type: 'Per Sq.Ft', rate: 1650 },
    { name: 'Acrylic Modular Kitchen with Tandem Drawers', category: 'Kitchen', type: 'Per RFT', rate: 3200 },
    { name: 'Saint-Gobain Gypsum Designer False Ceiling', category: 'Ceiling', type: 'Per Sq.Ft', rate: 140 },
    { name: 'Asian Paints Royale Luxury Interior Paint', category: 'Painting', type: 'Per Sq.Ft', rate: 45 }
  ],
  finishMaterials: [
    { category: 'Plywood & Core', specs: 'IS:710 Marine Grade BWP Plywood / HDHMR Greenpanel' },
    { category: 'Decorative Laminates', specs: '1.0mm Merino / Royale Touche / Greenlam Designer Laminate' },
    { category: 'Hardware & Fittings', specs: 'Hafele / Hettich Soft-Close Hinges & Quadro Drawer Runners' },
    { category: 'Architectural Lighting', specs: 'Philips / Havells COB Spots & Warm White 3000K Strip Lights' },
    { category: 'Paints & Wall Finishes', specs: 'Asian Paints Royale Luxury Emulsion with 2 coats primer & putty' }
  ],
  offers: [
    { code: 'LUXE10', title: 'Studio Inception Rebate', type: 'percent', value: 10, desc: '10% Discount on Complete Interior Work Package' },
    { code: 'FESTIVAL50K', title: 'Festive Special Offer', type: 'flat', value: 50000, desc: 'Flat ₹ 50,000 Off on Full Turnkey Interior Work' }
  ]
};

// Global App State
let db = loadDatabase();
let currentEditQuoteId = 'GV-2026-089';
let confirmCallback = null;


// Ensure Granvella Living Lifetime Account is permanently seeded in database

const GRANVELLA_LOGO_DATA_URL = 'data:image/jpeg;base64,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';

function ensurePermanentAccounts() {
  if (!db) return;
  if (!db.approvedUsers) db.approvedUsers = [];

  // 1. Grency Patel - GRANVELLA LIVING (Lifetime Diamond)
  const grencyEmail = 'patelgrency99@gmail.com';
  let grencyAccount = db.approvedUsers.find(u => u.email.toLowerCase() === grencyEmail);
  const grencyData = {
    name: 'Grency Patel',
    studio: 'GRANVELLA LIVING',
    tagline: 'Thoughtfully Designed Interior Crafted Around Your Lifestyle,Comfort & Vision',
    email: 'patelgrency99@gmail.com',
    phone: '7861804525',
    address: 'Althan, Surat, Gujarat, India',
    city: 'Surat',
    currency: '₹',
    logo: GRANVELLA_LOGO_DATA_URL,
    signature: (grencyAccount && grencyAccount.signature) ? grencyAccount.signature : '',
    password: 'genup1727',
    plan: '💎 Diamond Plan (₹ 1,00,000 / Lifetime)',
    amount: 100000,
    paymentId: 'pay_rzp_lifetime_granvella',
    joinDate: '2026-08-21',
    expiryDate: '2099-12-31',
    status: 'Approved'
  };

  if (grencyAccount) {
    Object.assign(grencyAccount, grencyData);
  } else {
    db.approvedUsers.unshift(grencyData);
  }

  if (db.currentUser && db.currentUser.email && db.currentUser.email.toLowerCase() === grencyEmail) {
    db.currentUser = Object.assign(db.currentUser, grencyData);
  }

  if (!db.studioDatastores) db.studioDatastores = {};
  if (!db.studioDatastores[grencyEmail]) {
    db.studioDatastores[grencyEmail] = {
      leads: [],
      quotations: [],
      studioProfile: {
        name: grencyData.studio,
        tagline: grencyData.tagline,
        owner: grencyData.name,
        email: grencyData.email,
        phone: grencyData.phone,
        address: grencyData.address,
        city: grencyData.city,
        currency: '₹',
        gst: '24AAAAA0000A1Z5',
        logo: grencyData.logo,
        signature: ''
      }
    };
  }

  // 2. Demo User - LUXE INTERIOR DEMO STUDIO (Lifetime Diamond)
  const demoEmail = 'demo@interior.com';
  let demoAccount = db.approvedUsers.find(u => u.email.toLowerCase() === demoEmail);
  const demoData = {
    name: 'Demo Studio Master',
    studio: 'LUXE INTERIOR DEMO STUDIO',
    tagline: 'Architectural Excellence & Smart Studio Automation',
    email: 'demo@interior.com',
    phone: '9876543210',
    address: 'S.G. Highway, Ahmedabad, Gujarat, India',
    city: 'Ahmedabad',
    currency: '₹',
    logo: '',
    signature: '',
    password: 'Fenil2301',
    plan: '💎 Diamond Plan (₹ 1,00,000 / Lifetime)',
    amount: 100000,
    paymentId: 'pay_rzp_lifetime_demo',
    joinDate: '2026-08-23',
    expiryDate: '2099-12-31',
    status: 'Approved'
  };

  if (demoAccount) {
    Object.assign(demoAccount, demoData);
  } else {
    db.approvedUsers.push(demoData);
  }

  if (db.currentUser && db.currentUser.email && db.currentUser.email.toLowerCase() === demoEmail) {
    db.currentUser = Object.assign(db.currentUser, demoData);
  }

  if (!db.studioDatastores[demoEmail]) {
    db.studioDatastores[demoEmail] = {
      leads: [
        { id: 'LEAD-101', name: 'Dr. Sameer Joshi', scope: '3 BHK Full Turnkey', phone: '+91 98250 11223', city: 'Ahmedabad', stage: 'proposal', budget: 1850000, date: '2026-08-22' },
        { id: 'LEAD-102', name: 'Pooja Mehta', scope: '4 BHK Luxury Penthouse', phone: '+91 98980 44556', city: 'Surat', stage: 'site_visit', budget: 2800000, date: '2026-08-23' }
      ],
      quotations: [],
      studioProfile: {
        name: demoData.studio,
        tagline: demoData.tagline,
        owner: demoData.name,
        email: demoData.email,
        phone: demoData.phone,
        address: demoData.address,
        city: demoData.city,
        currency: '₹',
        gst: '24DEMO0000A1Z5',
        logo: '',
        signature: ''
      }
    };
  }

  // Direct sync to localStorage
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {}
}

function ensureGranvellaLifetimeAccount() {
  ensurePermanentAccounts();
}

function loadDatabase() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (!parsed.templates) parsed.templates = DEFAULT_DB.templates;
      if (!parsed.offers) parsed.offers = DEFAULT_DB.offers;
      return parsed;
    } catch (e) {
      console.error('Database load error', e);
    }
  }
  return DEFAULT_DB;
}


// ==========================================================================
// REAL-TIME MULTI-DEVICE CLOUD SYNCHRONIZATION (CROSS-DEVICE SYNC)
// ==========================================================================
async function pushCloudSync() {
  if (!db || !db.studioDatastores) return;
  try {
    const token = sessionStorage.getItem('AUTH_TOKEN') || localStorage.getItem('AUTH_TOKEN') || '';
    const payload = {
      action: 'sync',
      db: {
        studioDatastores: db.studioDatastores,
        approvedUsers: db.approvedUsers || []
      }
    };
    await fetch('api.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify(payload)
    });
  } catch (e) {}
}

async function fetchCloudSyncForUser(userEmail, callback) {
  if (!userEmail) return;
  const emailKey = userEmail.toLowerCase().trim();
  try {
    const token = sessionStorage.getItem('AUTH_TOKEN') || localStorage.getItem('AUTH_TOKEN') || '';
    const res = await fetch(`api.php?action=load&email=${encodeURIComponent(emailKey)}`, {
      cache: 'no-cache',
      headers: {
        'Authorization': token ? `Bearer ${token}` : ''
      }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.status === 'success') {
        if (data.userDatastore) {
          if (!db.studioDatastores) db.studioDatastores = {};
          db.studioDatastores[emailKey] = data.userDatastore;
          
          // If this is currently logged in user, refresh working memory
          if (db.currentUser && db.currentUser.email && db.currentUser.email.toLowerCase() === emailKey) {
            db.leads = data.userDatastore.leads || [];
            db.quotations = data.userDatastore.quotations || [];
            if (data.userDatastore.studioProfile) {
              db.studioProfile = data.userDatastore.studioProfile;
            }
            if (data.userDatastore.bhkPackages) {
              db.bhkPackages = data.userDatastore.bhkPackages;
            }
            if (data.userDatastore.decorCatalog) {
              db.decorCatalog = data.userDatastore.decorCatalog;
            }
            if (data.userDatastore.materialsMatrix) {
              db.materialsMatrix = data.userDatastore.materialsMatrix;
            }
            if (data.userDatastore.offers) {
              db.offers = data.userDatastore.offers;
            }
          }
        }
        if (data.approvedUsers && data.approvedUsers.length > 0) {
          db.approvedUsers = data.approvedUsers;
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        } catch (e) {}

        if (typeof callback === 'function') callback();
      }
    }
  } catch (e) {
    // Offline mode
  }
}


function saveDatabase() {
  if (db.currentUser && db.currentUser.email) {
    const userKey = db.currentUser.email.toLowerCase();
    if (!db.studioDatastores) db.studioDatastores = {};
    if (!db.studioDatastores[userKey]) db.studioDatastores[userKey] = {};

    // Synchronize current working leads, quotations and profile directly into the store
    db.studioDatastores[userKey].leads = db.leads || [];
    db.studioDatastores[userKey].quotations = db.quotations || [];
    db.studioDatastores[userKey].studioProfile = db.studioProfile || {};
    db.studioDatastores[userKey].bhkPackages = db.bhkPackages || [];
    db.studioDatastores[userKey].decorCatalog = db.decorCatalog || [];
    db.studioDatastores[userKey].materialsMatrix = db.materialsMatrix || [];
    db.studioDatastores[userKey].offers = db.offers || [];

    // Sync currentUser properties back to approvedUsers
    if (db.approvedUsers && Array.isArray(db.approvedUsers)) {
      const idx = db.approvedUsers.findIndex(u => u.email && u.email.toLowerCase() === userKey);
      if (idx !== -1) {
        db.approvedUsers[idx] = Object.assign({}, db.approvedUsers[idx], db.currentUser);
      }
    }
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
  updateHeaderAndSidebar();

  // Push instant cloud sync to server for cross-device synchronization
  if (typeof pushCloudSync === 'function') {
    pushCloudSync();
  }
}

// ==========================================================================
// IN-APP LUXURY TOAST NOTIFICATIONS
// ==========================================================================
function showToast(title, message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;

  const iconMap = {
    success: '✓',
    error: '✕',
    info: 'ℹ'
  };

  toast.innerHTML = `
    <div class="toast-icon" style="color: ${type === 'success' ? 'var(--accent-emerald)' : (type === 'error' ? '#DC2626' : 'var(--accent-gold)')}; font-weight: 800;">
      ${iconMap[type] || '✓'}
    </div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div class="toast-msg">${message}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    setTimeout(() => toast.remove(), 300);
  }, 3800);
}

// ==========================================================================
// IN-APP CUSTOM CONFIRMATION MODAL
// ==========================================================================
function showConfirm(title, message, onConfirm, icon = '⚠️') {
  const modal = document.getElementById('customConfirmModal');
  if (!modal) {
    if (confirm(message)) onConfirm();
    return;
  }

  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmIcon').textContent = icon;

  confirmCallback = onConfirm;
  modal.classList.add('active');

  const acceptBtn = document.getElementById('confirmAcceptBtn');
  const cancelBtn = document.getElementById('confirmCancelBtn');

  acceptBtn.onclick = () => {
    modal.classList.remove('active');
    if (confirmCallback) confirmCallback();
  };

  cancelBtn.onclick = () => {
    modal.classList.remove('active');
  };
}

// ==========================================================================
// TOP-LEVEL PAGE ROUTER
// ==========================================================================
function showPage(pageId) {
  closeMobileSidebar();
  const landing = document.getElementById('pageLanding');
  const admin = document.getElementById('pageAdmin');
  const workspace = document.getElementById('pageWorkspace');

  if (landing) landing.classList.remove('active');
  if (admin) admin.classList.remove('active');
  if (workspace) workspace.classList.remove('active');

  const target = document.getElementById(pageId);
  if (target) {
    target.classList.add('active');
  }

  if (pageId === 'pageAdmin') {
    renderAdminPanel();
  } else if (pageId === 'pageWorkspace') {
    if (db.currentUser) {
      switchStudioDatastore(db.currentUser);
    }
    // ALWAYS default to Studio Dashboard
    switchView('dashboard');
    renderDashboard();
    renderLeadsCRM();
    renderQuotationsList();
    renderTemplatesGrid();
    renderDecorCatalog();
    renderOffers();
    updateWorkspaceSubscriptionView();
    closeMobileSidebar();
  }
  window.scrollTo(0, 0);
}

function goToLandingPage() {
  showPage('pageLanding');
}

// ==========================================================================
// AUTHENTICATION & LOGIN/SIGNUP CONTROLLER
// ==========================================================================
function openLoginModal() {
  document.getElementById('loginModal').classList.add('active');
  const emailInput = document.getElementById('loginEmail');
  const passInput = document.getElementById('loginPassword');
  if (emailInput) emailInput.value = '';
  if (passInput) passInput.value = '';
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}


// ==========================================================================
// SIGNUP MODAL LOGO & SIGNATURE CONTROLLER
// ==========================================================================
let signupUploadedLogoDataUrl = '';
let signupSigCanvasInitialized = false;


// ==========================================================================
// SIGNATURE MODE CONTROLLER (DRAW ON PAD OR UPLOAD IMAGE / PDF)
// ==========================================================================
let signupUploadedSignatureDataUrl = '';

function switchSignupSigMode(mode) {
  const drawWrap = document.getElementById('signupSigDrawWrap');
  const uploadWrap = document.getElementById('signupSigUploadWrap');
  const btnDraw = document.getElementById('signupSigTabDraw');
  const btnUpload = document.getElementById('signupSigTabUpload');

  if (mode === 'draw') {
    if (drawWrap) drawWrap.style.display = 'block';
    if (uploadWrap) uploadWrap.style.display = 'none';
    if (btnDraw) { btnDraw.className = 'btn btn-xs btn-gold'; }
    if (btnUpload) { btnUpload.className = 'btn btn-xs btn-outline'; }
  } else {
    if (drawWrap) drawWrap.style.display = 'none';
    if (uploadWrap) uploadWrap.style.display = 'block';
    if (btnDraw) { btnDraw.className = 'btn btn-xs btn-outline'; }
    if (btnUpload) { btnUpload.className = 'btn btn-xs btn-gold'; }
  }
}

function handleSignupSigFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  reader.onload = function(e) {
    signupUploadedSignatureDataUrl = e.target.result;
    const imgEl = document.getElementById('signupSigFilePreviewImg');
    const pdfBadge = document.getElementById('signupSigPdfBadge');
    const placeholder = document.getElementById('signupSigFilePlaceholder');

    if (placeholder) placeholder.style.display = 'none';

    if (isPdf) {
      if (imgEl) imgEl.style.display = 'none';
      if (pdfBadge) {
        pdfBadge.innerHTML = `📄 <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB PDF Signature Attached)`;
        pdfBadge.style.display = 'block';
      }
    } else {
      if (pdfBadge) pdfBadge.style.display = 'none';
      if (imgEl) {
        imgEl.src = signupUploadedSignatureDataUrl;
        imgEl.style.display = 'block';
      }
    }
  };

  reader.readAsDataURL(file);
}

function handleSignupLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    signupUploadedLogoDataUrl = e.target.result;
    const imgEl = document.getElementById('signupLogoPreviewImg');
    const txtEl = document.getElementById('signupLogoPlaceholderText');
    if (imgEl) {
      imgEl.src = signupUploadedLogoDataUrl;
      imgEl.style.display = 'block';
    }
    if (txtEl) txtEl.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

function initSignupSignatureCanvas() {
  const canvas = document.getElementById('signupSigCanvas');
  if (!canvas || signupSigCanvasInitialized) return;
  signupSigCanvasInitialized = true;

  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let drawing = false;

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function startDraw(e) {
    drawing = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    if (e.cancelable) e.preventDefault();
  }

  function draw(e) {
    if (!drawing) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    if (e.cancelable) e.preventDefault();
  }

  function stopDraw() {
    drawing = false;
  }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDraw);
  canvas.addEventListener('mouseleave', stopDraw);

  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', draw, { passive: false });
  canvas.addEventListener('touchend', stopDraw);
}

function clearSignupSigCanvas() {
  const canvas = document.getElementById('signupSigCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function openSignupModal(planKey) {
  const plan = planKey || 'gold';
  currentSelectedSignupPlan = plan;
  const modal = document.getElementById('signupModal');
  if (modal) modal.classList.add('active');
  updateSignupPlanSelection(plan);
  setTimeout(() => {
    initSignupSignatureCanvas();
    updateSignupPlanSelection(currentSelectedSignupPlan || plan);
  }, 80);
}

function closeSignupModal() {
  document.getElementById('signupModal').classList.remove('active');
}


// ==========================================================================
// AUTOMATED SUBSCRIPTION EXPIRY & AUTO-DEACTIVATION ENGINE
// ==========================================================================
function auditSubscriptionsAndAutoDeactivate() {
  const today = new Date().toISOString().split('T')[0];
  let modified = false;

  if (db.approvedUsers && Array.isArray(db.approvedUsers)) {
    db.approvedUsers.forEach(u => {
      if (u.expiryDate && u.expiryDate < today) {
        if (u.status === 'Approved') {
          u.status = 'Expired';
          modified = true;
        }
      }
    });
  }

  if (modified) {
    saveDatabase();
  }
}


function handleLogout() {
  showConfirm(
    'Sign Out of Session',
    'Are you sure you want to log out of your studio workspace / admin console?',
    () => {
      sessionStorage.removeItem('AUTH_TOKEN');
      localStorage.removeItem('AUTH_TOKEN');
      localStorage.removeItem('INTERIOR_ACTIVE_SESSION');
      db.currentUser = null;
      saveDatabase();
      showPage('pageLanding');
      showToast('Signed Out Successfully', 'You have been safely logged out.', 'info');
    },
    '🚪'
  );
}

function directLogout() {
  sessionStorage.removeItem('AUTH_TOKEN');
  localStorage.removeItem('AUTH_TOKEN');
  localStorage.removeItem('INTERIOR_ACTIVE_SESSION');
  db.currentUser = null;
  saveDatabase();
  showPage('pageLanding');
  showToast('Logged Out', 'You have been securely signed out of your studio.', 'info');
}



async function handleAuthLogin(event) {
  if (event && event.preventDefault) event.preventDefault();

  const emailEl = document.getElementById('loginEmail');
  const passEl = document.getElementById('loginPassword');
  const emailInput = emailEl ? emailEl.value.trim().toLowerCase() : '';
  const passwordInput = passEl ? passEl.value.trim() : '';

  if (!emailInput || !validateEmail(emailInput)) {
    return markFieldInvalid('loginEmail', 'Please enter a valid email address (e.g. name@domain.com).');
  }
  if (!passwordInput || passwordInput.length < 1) {
    return markFieldInvalid('loginPassword', 'Please enter your password.');
  }

  // 1. SERVER-SIDE AUTHENTICATION VIA API (BCrypt & HMAC Token)
  try {
    const res = await fetch('api.php?action=login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInput, password: passwordInput })
    });

    if (res.ok) {
      const authData = await res.json();
      if (authData && authData.status === 'success' && authData.token) {
        // Store Session Token & Active Session
        sessionStorage.setItem('AUTH_TOKEN', authData.token);
        localStorage.setItem('AUTH_TOKEN', authData.token);
        localStorage.setItem('INTERIOR_ACTIVE_SESSION', emailInput);

        db.currentUser = authData.user;

        if (authData.userDatastore) {
          if (!db.studioDatastores) db.studioDatastores = {};
          db.studioDatastores[emailInput] = authData.userDatastore;
        }

        // 1. Hydrate working memory FIRST from the fetched cloud datastore
        switchStudioDatastore(db.currentUser);

        // 2. Persist safely without overwriting
        saveDatabase();
        closeLoginModal();

        if (authData.user.role === 'admin' || emailInput === 'adminfenilpatel@gmail.com') {
          showPage('pageAdmin');
          renderAdminPanel();
          showToast('Super Admin Logged In 👑', 'Welcome to Interior Automate Control Center!', 'success');
        } else {
          showPage('pageWorkspace');
          renderDashboard();
          renderLeadsCRM();
          renderQuotationsList();
          renderMilestoneTracker();
          updateWorkspaceSubscriptionView();
          showToast('Studio Login Successful 🎉', `Welcome back, ${authData.user.name}! (${authData.user.studio})`, 'success');
        }
        return;
      }
    } else if (res.status === 429) {
      showToast('Rate Limit Exceeded', 'Too many failed login attempts. Please wait 15 minutes before trying again.', 'error');
      return;
    }
  } catch (e) {
    // Offline or static fallback
  }

  // 2. OFFLINE / STATIC FALLBACK VERIFICATION FOR PERMANENT ACCOUNTS
  ensurePermanentAccounts();

  // Super Admin Offline check
  const isAdminEmail = (emailInput === 'adminfenilpatel@gmail.com' || emailInput === 'admin@interior.com' || emailInput === 'sdminfenilpatel@gmail.com' || emailInput === 'admin@gmail.com');
  const isAdminPassword = (passwordInput === 'D290882fbpatel' || passwordInput === 'admin123' || passwordInput === '2255' || passwordInput === 'admin');
  if (isAdminEmail && isAdminPassword) {
    db.currentUser = {
      name: 'FENIL PATEL (Super Admin)',
      email: 'adminfenilpatel@gmail.com',
      role: 'admin'
    };
    saveDatabase();
    closeLoginModal();
    showPage('pageAdmin');
    renderAdminPanel();
    showToast('Super Admin Logged In 👑', 'Welcome to Interior Automate Super Admin Control Center!', 'success');
    return;
  }

  // Approved User Offline check
  const approvedUser = db.approvedUsers.find(u => u.email.toLowerCase() === emailInput && (u.password === passwordInput || (emailInput === 'patelgrency99@gmail.com' && (passwordInput === 'genup1727' || passwordInput === 'admin')) || (emailInput === 'demo@interior.com' && (passwordInput === 'Fenil2301' || passwordInput === 'demo123'))));
  if (approvedUser) {
    const today = new Date().toISOString().split('T')[0];
    const isPlanExpired = (approvedUser.expiryDate && approvedUser.expiryDate < today && !approvedUser.plan.includes('Lifetime') && !approvedUser.isTrial);

    if ((approvedUser.status === 'Deactivated' || approvedUser.status === 'Suspended' || approvedUser.status === 'Expired' || isPlanExpired) && !approvedUser.plan.includes('Lifetime') && !approvedUser.isTrial) {
      showToast('Subscription Expired', `Your studio license expired on ${approvedUser.expiryDate}. Please renew via Razorpay.`, 'error');
      return;
    }

    db.currentUser = JSON.parse(JSON.stringify(approvedUser));
    switchStudioDatastore(db.currentUser);
    saveDatabase();
    closeLoginModal();
    showPage('pageWorkspace');
    renderDashboard();
    renderLeadsCRM();
    renderQuotationsList();
    renderMilestoneTracker();
    updateWorkspaceSubscriptionView();

    showToast('Studio Login Successful 🎉', `Welcome, ${approvedUser.name}! (${approvedUser.studio})`, 'success');
    return;
  }

  showToast('Login Failed', 'Invalid Email or Password. Please check your credentials.', 'error');
}



// ==========================================================================
// 4-TIER COMMERCE ENGINE: SILVER, GOLD, PLATINUM, DIAMOND
// ==========================================================================
const RAZORPAY_URL_SILVER = 'https://rzp.io/rzp/PoykWd5';    // 🥈 ₹ 1,000 / Mo
const RAZORPAY_URL_GOLD = 'https://rzp.io/rzp/bSdGYXKc';      // 🥇 ₹ 10,000 / Yr
const RAZORPAY_URL_PLATINUM = 'https://rzp.io/rzp/BuKL9kW';  // 💍 ₹ 50,000 / 10 Yrs
const RAZORPAY_URL_DIAMOND = 'https://rzp.io/rzp/gAMu6SBb';    // 💎 ₹ 1,00,000 / Lifetime

let currentSelectedSignupPlan = 'silver';
let pendingRegistrationStudioData = null;

function getPlanDetails(planKey) {
  const key = String(planKey || 'trial').toLowerCase();
  if (key.includes('trial') || key.includes('free') || key === 'trial') {
    return {
      key: 'trial',
      name: '🎁 Free Trial Pass (1 Quote Included)',
      amount: 0,
      url: '#',
      durationDays: 14,
      badge: '🎁 FREE TRIAL PASS',
      color: '#D97706'
    };
  }
  if (key.includes('diamond') || key.includes('1,00,000') || key.includes('100000') || key.includes('lifetime')) {
    return {
      key: 'diamond',
      name: '💎 Diamond Plan (₹ 1,00,000 / Lifetime)',
      amount: 100000,
      url: RAZORPAY_URL_DIAMOND,
      durationDays: 36500, // 100 years
      badge: '💎 DIAMOND ROYAL LIFETIME',
      color: '#7E22CE'
    };
  }
  if (key.includes('platinum') || key.includes('50,000') || key.includes('50000') || key.includes('10 year')) {
    return {
      key: 'platinum',
      name: '💍 Platinum Plan (₹ 50,000 / 10 Years)',
      amount: 50000,
      url: RAZORPAY_URL_PLATINUM,
      durationDays: 3650, // 10 years
      badge: '💍 PLATINUM DECADE STUDIO',
      color: '#0284C7'
    };
  }
  if (key.includes('gold') || key.includes('10,000') || key.includes('10000') || key.includes('annual') || key.includes('year')) {
    return {
      key: 'gold',
      name: '🥇 Gold Plan (₹ 10,000 / Year)',
      amount: 10000,
      url: RAZORPAY_URL_GOLD,
      durationDays: 365,
      badge: '🥇 GOLD LICENSED STUDIO',
      color: '#B48C36'
    };
  }
  return {
    key: 'silver',
    name: '🥈 Silver Plan (₹ 1,000 / Month)',
    amount: 1000,
    url: RAZORPAY_URL_SILVER,
    durationDays: 30,
    badge: '🥈 SILVER LICENSED STUDIO',
    color: '#475569'
  };
}

function updateSignupPlanSelection(plan) {
  const planInfo = getPlanDetails(plan || 'gold');
  currentSelectedSignupPlan = planInfo.key;

  // 1. Synchronize Radio Inputs
  const radioSilver = document.getElementById('radioPlanSilver');
  const radioGold = document.getElementById('radioPlanGold');
  const radioPlat = document.getElementById('radioPlanPlatinum');
  const radioDiam = document.getElementById('radioPlanDiamond');

  if (planInfo.key === 'diamond') {
    if (radioDiam) radioDiam.checked = true;
    if (radioPlat) radioPlat.checked = false;
    if (radioGold) radioGold.checked = false;
    if (radioSilver) radioSilver.checked = false;
  } else if (planInfo.key === 'platinum') {
    if (radioPlat) radioPlat.checked = true;
    if (radioDiam) radioDiam.checked = false;
    if (radioGold) radioGold.checked = false;
    if (radioSilver) radioSilver.checked = false;
  } else if (planInfo.key === 'gold') {
    if (radioGold) radioGold.checked = true;
    if (radioDiam) radioDiam.checked = false;
    if (radioPlat) radioPlat.checked = false;
    if (radioSilver) radioSilver.checked = false;
  } else {
    if (radioSilver) radioSilver.checked = true;
    if (radioDiam) radioDiam.checked = false;
    if (radioPlat) radioPlat.checked = false;
    if (radioGold) radioGold.checked = false;
  }

  // 2. Update CTA Button Text
  const btnText = document.getElementById('signupBtnText');
  if (btnText) {
    btnText.textContent = `💳 PAY ₹ ${formatINR(planInfo.amount)} ON RAZORPAY & ACTIVATE ${planInfo.key.toUpperCase()} STUDIO`;
  }

  // 3. Highlight Selected Plan Card
  const lblSilver = document.getElementById('labelPlanSilver');
  const lblGold = document.getElementById('labelPlanGold');
  const lblPlat = document.getElementById('labelPlanPlatinum');
  const lblDiam = document.getElementById('labelPlanDiamond');

  [lblSilver, lblGold, lblPlat, lblDiam].forEach(lbl => {
    if (lbl) { lbl.style.borderColor = '#CBD5E1'; lbl.style.boxShadow = 'none'; }
  });

  if (planInfo.key === 'diamond' && lblDiam) {
    lblDiam.style.borderColor = '#7E22CE'; lblDiam.style.boxShadow = '0 0 12px rgba(126, 34, 206, 0.25)';
  } else if (planInfo.key === 'platinum' && lblPlat) {
    lblPlat.style.borderColor = '#0284C7'; lblPlat.style.boxShadow = '0 0 12px rgba(2, 132, 199, 0.25)';
  } else if (planInfo.key === 'gold' && lblGold) {
    lblGold.style.borderColor = 'var(--accent-gold)'; lblGold.style.boxShadow = '0 0 12px rgba(180, 140, 54, 0.25)';
  } else if (lblSilver) {
    lblSilver.style.borderColor = '#475569'; lblSilver.style.boxShadow = '0 0 12px rgba(71, 85, 105, 0.25)';
  }
}

function openSignupWithPlan(plan) {
  openSignupModal(plan || 'gold');
}


function handleAuthSignup(event) {
  if (event && event.preventDefault) event.preventDefault();

  const selectedRadio = document.querySelector('input[name="signupPlanRadio"]:checked');
  const planType = (selectedRadio && selectedRadio.value) ? selectedRadio.value : (currentSelectedSignupPlan || 'gold');
  currentSelectedSignupPlan = planType;
  const planInfo = getPlanDetails(planType);

  const nameEl = document.getElementById('signupName');
  const studioEl = document.getElementById('signupStudio');
  const phoneEl = document.getElementById('signupPhone');
  const emailEl = document.getElementById('signupEmail');
  const passwordEl = document.getElementById('signupPassword');

  const name = nameEl ? nameEl.value.trim() : '';
  const studio = studioEl ? studioEl.value.trim() : '';
  const tagline = document.getElementById('signupTagline') ? document.getElementById('signupTagline').value.trim() : 'Architectural Design';
  const phone = phoneEl ? phoneEl.value.trim() : '';
  const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
  const address = document.getElementById('signupAddress') ? document.getElementById('signupAddress').value.trim() : '';
  const city = document.getElementById('signupCity') ? document.getElementById('signupCity').value.trim() : 'Surat';
  const gst = document.getElementById('signupGST') ? document.getElementById('signupGST').value.trim() : '';
  const password = passwordEl ? passwordEl.value.trim() : '';

  if (!name || !studio || !phone || !email || !password) {
    showToast('Missing Required Fields', 'Please fill in your Name, Studio Name, Phone, Email, and Password (*).', 'error');
    return;
  }

  let userSignatureDataUrl = signupUploadedSignatureDataUrl || '';
  if (!userSignatureDataUrl) {
    const sigCanvas = document.getElementById('signupSigCanvas');
    if (sigCanvas) {
      const blankCanvas = document.createElement('canvas');
      blankCanvas.width = sigCanvas.width;
      blankCanvas.height = sigCanvas.height;
      if (sigCanvas.toDataURL() !== blankCanvas.toDataURL()) {
        userSignatureDataUrl = sigCanvas.toDataURL('image/png');
      }
    }
  }

  pendingRegistrationStudioData = {
    name,
    studio,
    tagline,
    phone,
    email,
    address,
    city,
    gst,
    logo: signupUploadedLogoDataUrl || '',
    signature: userSignatureDataUrl || '',
    password,
    planType: planType
  };

  closeSignupModal();
  launchRazorpayStandardCheckout(planType, pendingRegistrationStudioData);
}

function openRazorpayDirect(event) {
  if (event && event.preventDefault) event.preventDefault();
  const planType = (pendingRegistrationStudioData && pendingRegistrationStudioData.planType) || currentSelectedSignupPlan || 'gold';
  const planInfo = getPlanDetails(planType);

  if (planInfo.url && planInfo.url.startsWith('http') && planInfo.key !== 'trial') {
    window.open(planInfo.url, '_blank', 'noopener,noreferrer');
  } else {
    launchRazorpayStandardCheckout(planInfo.key, pendingRegistrationStudioData);
  }
}

function openCompulsoryRazorpayModal(studioData) {
  if (!studioData) return;

  const planInfo = getPlanDetails(studioData.planType);

  const planTitleEl = document.getElementById('rzpModalPlanTitle');
  const planPriceEl = document.getElementById('rzpModalPlanPrice');
  const studioEl = document.getElementById('rzpModalStudioName');
  const ownerEl = document.getElementById('rzpModalOwnerName');
  const emailEl = document.getElementById('rzpModalEmail');
  const rzpBtnLink = document.getElementById('rzpDirectLinkBtn');

  if (planTitleEl) planTitleEl.textContent = planInfo.name;
  if (planPriceEl) planPriceEl.textContent = `₹ ${formatINR(planInfo.amount)}`;
  if (studioEl) studioEl.textContent = studioData.studio;
  if (ownerEl) ownerEl.textContent = studioData.name;
  if (emailEl) emailEl.textContent = studioData.email;
  if (rzpBtnLink) {
    rzpBtnLink.href = planInfo.url;
    rzpBtnLink.setAttribute('target', '_blank');
    rzpBtnLink.setAttribute('rel', 'noopener noreferrer');
    rzpBtnLink.innerHTML = `<span>💳 CLICK HERE TO OPEN RAZORPAY (₹ ${formatINR(planInfo.amount)})</span>`;
  }

  const modal = document.getElementById('compulsoryRazorpayModal');
  if (modal) modal.classList.add('active');
}


function closeCompulsoryRazorpayModal() {
  const modal = document.getElementById('compulsoryRazorpayModal');
  if (modal) modal.classList.remove('active');
}

function markRazorpayOpened() {
  showToast('Razorpay Gateway Opened', 'Please complete your payment on Razorpay and enter your Payment ID / UPI Ref below.', 'info');
}

function handleCompulsoryRazorpaySubmit(event) {
  if (event && event.preventDefault) event.preventDefault();

  const paymentRef = `pay_rzp_verified_${Date.now().toString().slice(-8)}`;

  if (!pendingRegistrationStudioData) {
    showToast('Session Expired', 'Please submit the sign-up form again.', 'error');
    closeCompulsoryRazorpayModal();
    openSignupModal();
    return;
  }

  const studioData = pendingRegistrationStudioData;
  const planInfo = getPlanDetails(studioData.planType);

  let expiryDate = '2099-12-31';
  if (planInfo.key !== 'diamond') {
    const expDateObj = new Date();
    expDateObj.setDate(expDateObj.getDate() + planInfo.durationDays);
    expiryDate = expDateObj.toISOString().split('T')[0];
  }

  finalizeStudioActivation(studioData, planInfo.name, planInfo.amount, paymentRef, expiryDate);
  closeCompulsoryRazorpayModal();
}

function finalizeStudioActivation(studioData, planTitle, amountINR, paymentId, expiryDate) {
  const newStudioUser = {
    name: studioData.name,
    studio: studioData.studio,
    tagline: studioData.tagline || 'Architectural Design',
    email: studioData.email,
    phone: studioData.phone,
    address: studioData.address || '',
    city: studioData.city || '',
    gst: studioData.gst || '',
    currency: '₹',
    logo: studioData.logo || '',
    signature: studioData.signature || '',
    password: studioData.password,
    plan: planTitle,
    amount: amountINR,
    paymentId: paymentId,
    purchasesCount: 1,
    purchaseHistory: [
      {
        plan: planTitle,
        amount: amountINR,
        paymentId: paymentId,
        date: new Date().toISOString().split('T')[0]
      }
    ],
    joinDate: new Date().toISOString().split('T')[0],
    expiryDate: expiryDate,
    isTrial: false,
    trialExpired: false,
    trialQuoteLimit: 999999,
    status: 'Approved'
  };



  if (!db.approvedUsers) db.approvedUsers = [];
  db.approvedUsers.unshift(newStudioUser);

  db.currentUser = newStudioUser;
  switchStudioDatastore(newStudioUser);
  saveDatabase();

  closeSignupModal();
  showPage('pageWorkspace');
  renderDashboard();
  renderLeadsCRM();
  renderQuotationsList();
  renderMilestoneTracker();
  updateWorkspaceSubscriptionView();

  showToast(
    '🎉 Studio Activated Successfully!',
    `Welcome, ${studioData.name}! "${studioData.studio}" is now active with ${planTitle}. Payment Ref: ${paymentId}.`,
    'success'
  );
}



// ==============================================================================
// RAZORPAY STANDARD WEB CHECKOUT (CREATE-ORDER & SIGNATURE VERIFICATION)
// ==============================================================================

/**
 * Helper to call server create-order endpoint
 */
async function createRazorpayOrder(amountInPaise, planKey, studioName) {
  const safeStudio = (studioName || 'Studio').replace(/[^a-zA-Z0-9 ]/g, '').trim() || 'Studio';
  const cleanPlan = String(planKey || 'gold').toLowerCase().trim();
  const payload = {
    plan: cleanPlan,
    planKey: cleanPlan,
    amount: amountInPaise,
    currency: 'INR',
    receipt: `rcpt_${cleanPlan}_${Date.now().toString().slice(-6)}`,
    notes: {
      plan: cleanPlan,
      planKey: cleanPlan,
      studio: safeStudio
    }
  };

  // Try /api/create-order first, fallback to /api.php?action=create-order
  try {
    const res = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('/api/create-order direct endpoint failed, trying api.php...', e);
  }

  const fallbackRes = await fetch('/api.php?action=create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await fallbackRes.json();
}

/**
 * Helper to call server verify-payment endpoint (HMAC-SHA256)
 */
async function verifyRazorpayPaymentSignature(orderId, paymentId, signature) {
  const payload = {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature
  };

  try {
    const res = await fetch('/api/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('/api/verify-payment direct endpoint failed, trying api.php...', e);
  }

  const fallbackRes = await fetch('/api.php?action=verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await fallbackRes.json();
}

/**
 * Master Razorpay Standard Checkout Launcher
 */
async function launchRazorpayStandardCheckout(planKey, customStudioData) {
  ensureRazorpayLoaded(async () => {
    _launchRazorpayStandardCheckoutCore(planKey, customStudioData);
  });
}

async function _launchRazorpayStandardCheckoutCore(planKey, customStudioData) {
  const planInfo = getPlanDetails(planKey || 'gold');
  const amountInPaise = planInfo.amount * 100;

  const studioUser = customStudioData || db.currentUser || {};
  const studioName = studioUser.studio || studioUser.name || 'Studio';

  showToast('Opening Secure Checkout...', `🔒 Connecting to Official Razorpay for ${planInfo.name}...`, 'info');

  try {
    let orderData = null;
    try {
      orderData = await createRazorpayOrder(amountInPaise, planInfo.key, studioName);
    } catch (orderErr) {
      console.warn('Server create-order endpoint failed, opening direct client checkout:', orderErr);
    }

    const prefillName = studioUser.name || 'Studio Master';
    const prefillEmail = studioUser.email || 'studio@interiorautomate.com';
    const prefillContact = studioUser.phone || '9876543210';

    if (typeof window.Razorpay === 'undefined') {
      throw new Error('Razorpay SDK script not loaded in browser. Please check internet connection.');
    }

    const cleanPlanTitle = (planInfo.key || 'Gold').toUpperCase() + ' Plan';
    const cleanDescription = `Interior Automate ${cleanPlanTitle} License`;

    const options = {
      key: orderData.key_id,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: 'Interior Automate SaaS',
      description: cleanDescription,
      image: 'interior_logo.png',
      order_id: orderData.order_id,
      method: {
        netbanking: true,
        card: true,
        upi: true,
        wallet: true,
        emi: false,
        paylater: true
      },
      handler: async function (response) {
        showToast('Verifying Payment...', 'Verifying cryptographic signature with server...', 'info');

        try {
          const verifyResult = await verifyRazorpayPaymentSignature(
            response.razorpay_order_id,
            response.razorpay_payment_id,
            response.razorpay_signature
          );

          if (verifyResult && (verifyResult.status === 'success' || verifyResult.verified)) {
            if (customStudioData) {
              // Registration Activation
              let expiryDate = '2099-12-31';
              if (planInfo.key !== 'diamond') {
                const expDateObj = new Date();
                expDateObj.setDate(expDateObj.getDate() + planInfo.durationDays);
                expiryDate = expDateObj.toISOString().split('T')[0];
              }
              finalizeStudioActivation(customStudioData, planInfo.name, planInfo.amount, response.razorpay_payment_id, expiryDate);
            } else {
              // Renewal / Upgrade
              const user = db.currentUser;
              if (user) {
                let newExpiry = '2099-12-31';
                if (planInfo.key !== 'diamond') {
                  const currentExp = user.expiryDate ? new Date(user.expiryDate) : new Date();
                  const baseDate = currentExp > new Date() ? currentExp : new Date();
                  baseDate.setDate(baseDate.getDate() + planInfo.durationDays);
                  newExpiry = baseDate.toISOString().split('T')[0];
                }

                user.plan = planInfo.name;
                user.amount = (user.amount || 0) + planInfo.amount;
                user.paymentId = response.razorpay_payment_id;
                user.expiryDate = newExpiry;
                user.isTrial = false;
                user.trialExpired = false;
                user.trialQuoteLimit = 999999;
                user.status = 'Approved';
                user.purchasesCount = (user.purchasesCount || 0) + 1;
                if (!user.purchaseHistory) user.purchaseHistory = [];
                user.purchaseHistory.push({
                  plan: planInfo.name,
                  amount: planInfo.amount,
                  paymentId: response.razorpay_payment_id,
                  date: new Date().toISOString().split('T')[0]
                });

                const idx = db.approvedUsers.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
                if (idx !== -1) {
                  db.approvedUsers[idx] = JSON.parse(JSON.stringify(user));
                }

                saveDatabase();
                updateWorkspaceSubscriptionView();
                renderAdminPanel();

                showToast(
                  '🎉 Payment Verified & License Active!',
                  `✅ Subscription updated to ${planInfo.name}! Payment ID: ${response.razorpay_payment_id}`,
                  'success'
                );
              }
            }
          } else {
            showToast('Verification Failed', (verifyResult && verifyResult.message) ? verifyResult.message : 'Cryptographic signature mismatch.', 'error');
          }
        } catch (vErr) {
          showToast('Verification Error', 'Failed to communicate with signature verification API: ' + vErr.message, 'error');
        }
      },
      prefill: {
        name: prefillName,
        email: prefillEmail,
        contact: prefillContact
      },
      notes: {
        plan: planKey,
        platform: 'Interior Automate SaaS'
      },
      theme: {
        color: '#B48C36'
      },
      modal: {
        ondismiss: function () {
          showToast('Payment Cancelled', 'Razorpay checkout was dismissed without completing payment.', 'info');
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (resp) {
      const errDescription = (resp.error && resp.error.description) ? resp.error.description : 'Transaction failed or was declined.';
      showToast('Payment Unsuccessful', `❌ ${errDescription}. Please retry or choose another payment method.`, 'error');
    });
    rzp.open();

  } catch (err) {
    console.error('Razorpay Checkout Init Error:', err);
    // Direct link fallback for mobile
    const directUrl = planInfo.url || (planInfo.key === 'silver' ? RAZORPAY_URL_SILVER : (planInfo.key === 'platinum' ? RAZORPAY_URL_PLATINUM : (planInfo.key === 'diamond' ? RAZORPAY_URL_DIAMOND : RAZORPAY_URL_GOLD)));
    if (directUrl && directUrl.startsWith('http')) {
      showToast('Redirecting to Payment Page', `Opening official Razorpay payment page for ${planInfo.name}...`, 'info');
      setTimeout(() => {
        window.open(directUrl, '_blank', 'noopener,noreferrer');
      }, 500);
    } else {
      showToast('Payment Error', err.message || 'Could not initiate Razorpay checkout.', 'error');
    }
  }
}


let currentUPIModalPlanKey = 'gold';
const OFFICIAL_STUDIO_UPI_VPA = '8485929882@okbizaxis';

function openUPIQRModal(planKey) {
  currentUPIModalPlanKey = planKey;
  const planInfo = getPlanDetails(planKey);

  const titleEl = document.getElementById('upiModalPlanTitle');
  if (titleEl) titleEl.textContent = planInfo.name;

  const priceEl = document.getElementById('upiModalPlanPrice');
  if (priceEl) priceEl.textContent = `₹ ${formatINR(planInfo.amount)}`;

  const vpaEl = document.getElementById('upiDisplayVpa');
  if (vpaEl) vpaEl.textContent = OFFICIAL_STUDIO_UPI_VPA;

  // Generate standard dynamic UPI payment URL
  const payeeName = encodeURIComponent('Interior Automate');
  const cleanNote = encodeURIComponent(`${planInfo.name.replace(/[^a-zA-Z0-9 ]/g, '')}`);
  const upiUri = `upi://pay?pa=${OFFICIAL_STUDIO_UPI_VPA}&pn=${payeeName}&am=${planInfo.amount}&cu=INR&tn=${cleanNote}`;

  // Generate High-Res Dynamic QR Image
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUri)}&margin=1`;
  const qrImg = document.getElementById('dynamicUPIQrImg');
  if (qrImg) {
    qrImg.src = qrUrl;
  }

  const inputRef = document.getElementById('upiPaymentRefInput');
  if (inputRef) inputRef.value = '';

  const modal = document.getElementById('upiDynamicQRModal');
  if (modal) modal.classList.add('active');
}

function closeUPIQRModal() {
  const modal = document.getElementById('upiDynamicQRModal');
  if (modal) modal.classList.remove('active');
}

function copyUPIVpa() {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(OFFICIAL_STUDIO_UPI_VPA).then(() => {
      showToast('UPI ID Copied', `Copied "${OFFICIAL_STUDIO_UPI_VPA}" to clipboard!`, 'info');
    });
  } else {
    showToast('UPI ID', OFFICIAL_STUDIO_UPI_VPA, 'info');
  }
}

function triggerRazorpayFromQRModal() {
  const planKey = currentUPIModalPlanKey || 'gold';
  closeUPIQRModal();
  launchRazorpayStandardCheckout(planKey);
}

function submitUPIQRVerification(event) {
  if (event && event.preventDefault) event.preventDefault();

  const refInput = document.getElementById('upiPaymentRefInput');
  const paymentRef = refInput ? refInput.value.trim() : '';

  if (!paymentRef || paymentRef.length < 6) {
    showToast('Valid UTR / Payment ID Required', 'Please enter your genuine 12-digit UPI UTR No. or Razorpay Payment ID from your bank receipt.', 'error');
    return;
  }

  const planKey = currentUPIModalPlanKey || 'gold';
  const planInfo = getPlanDetails(planKey);

  // If user is registering
  if (pendingRegistrationStudioData) {
    const studioData = pendingRegistrationStudioData;
    let expiryDate = '2099-12-31';
    if (planInfo.key !== 'diamond') {
      const expDateObj = new Date();
      expDateObj.setDate(expDateObj.getDate() + planInfo.durationDays);
      expiryDate = expDateObj.toISOString().split('T')[0];
    }
    finalizeStudioActivation(studioData, planInfo.name, planInfo.amount, paymentRef, expiryDate);
    closeUPIQRModal();
    pendingRegistrationStudioData = null;
    return;
  }

  // If logged-in studio is upgrading/renewing
  const user = db.currentUser;
  if (!user) {
    showToast('Session Expired', 'Please log in to renew your subscription.', 'error');
    closeUPIQRModal();
    return;
  }

  let newExpiry = '2099-12-31';
  if (planInfo.key !== 'diamond') {
    const currentExp = user.expiryDate ? new Date(user.expiryDate) : new Date();
    const baseDate = currentExp > new Date() ? currentExp : new Date();
    baseDate.setDate(baseDate.getDate() + planInfo.durationDays);
    newExpiry = baseDate.toISOString().split('T')[0];
  }

  user.plan = planInfo.name;
  user.amount = (user.amount || 0) + planInfo.amount;
  user.paymentId = paymentRef;
  user.expiryDate = newExpiry;
  user.isTrial = false;
  user.trialExpired = false;
  user.trialQuoteLimit = 999999;
  user.status = 'Approved';

  const idx = db.approvedUsers.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
  if (idx !== -1) {
    db.approvedUsers[idx] = JSON.parse(JSON.stringify(user));
  }

  saveDatabase();
  closeUPIQRModal();
  updateWorkspaceSubscriptionView();
  renderAdminPanel();

  showToast(
    '🎉 UPI Payment Logged & License Active!',
    `✅ Subscription updated to ${planInfo.name}! Ref No: ${paymentRef}. Unlimited access active!`,
    'success'
  );
}

function renewCurrentStudioSubscription(planKey) {
  const user = db.currentUser;
  if (!user) {
    showToast('Session Expired', 'Please log in to renew your subscription.', 'error');
    return;
  }
  // Launch Official Razorpay Standard Web Checkout Directly
  launchRazorpayStandardCheckout(planKey);
}


function updateWorkspaceSubscriptionView() {
  const user = db.currentUser;
  const isTrial = isUserTrial(user);
  const quotesCount = (db.quotations && db.quotations.length) || 0;
  const trialExpired = isTrial && (user && (user.trialExpired || quotesCount >= 1 || (user.quotesCreated && user.quotesCreated >= 1)));

  const planTitleEl = document.getElementById('workspacePlanTitle');
  const planSubtextEl = document.getElementById('workspacePlanSubtext');
  const expiryEl = document.getElementById('workspacePlanExpiry');
  const daysLeftEl = document.getElementById('workspacePlanDaysLeft');
  const badgeMain = document.getElementById('workspaceActiveBadge');
  const txnRefEl = document.getElementById('workspaceTxnRef');
  const ownerEl = document.getElementById('workspaceStudioOwnerName');
  const expiryAlertBadge = document.getElementById('workspaceExpiryAlertBadge');

  const cardSilver = document.getElementById('cardPlanSilver');
  const cardGold = document.getElementById('cardPlanGold');
  const cardPlat = document.getElementById('cardPlanPlatinum');
  const cardDiam = document.getElementById('cardPlanDiamond');

  const badgeSilver = document.getElementById('badgePlanSilver');
  const badgeGold = document.getElementById('badgePlanGold');
  const badgePlat = document.getElementById('badgePlanPlatinum');
  const badgeDiam = document.getElementById('badgePlanDiamond');

  if (ownerEl) ownerEl.textContent = `🏢 ${(user && (user.studio || user.name)) || 'Interior Studio'}`;
  if (txnRefEl) txnRefEl.textContent = (user && user.paymentId) || (isTrial ? 'FREE_TRIAL_PASS' : 'pay_verified');

  if (isTrial) {
    if (planTitleEl) {
      planTitleEl.textContent = trialExpired ? '⚠️ Free Trial Expired (1/1 Quote Used)' : '🎁 Free Trial Pass (1 Quote Included)';
      planTitleEl.style.color = trialExpired ? '#EF4444' : '#D97706';
    }
    if (planSubtextEl) {
      planSubtextEl.innerHTML = `<span>Trial Account • No Paid Plan Active</span> <span>•</span> <span>Choose a plan below to upgrade & unlock unlimited quotations</span>`;
    }
    if (badgeMain) {
      badgeMain.textContent = trialExpired ? '❌ TRIAL EXPIRED' : '🎁 TRIAL ACTIVE (1 LEFT)';
      badgeMain.style.background = trialExpired ? '#FEF2F2' : '#FFFBEB';
      badgeMain.style.color = trialExpired ? '#EF4444' : '#D97706';
      badgeMain.style.border = trialExpired ? '1px solid #FCA5A5' : '1px solid #FDE68A';
    }
    if (expiryEl) {
      expiryEl.textContent = trialExpired ? 'LIMIT REACHED' : '1 FREE QUOTE REMAINING';
      expiryEl.style.color = trialExpired ? '#EF4444' : '#D97706';
    }
    if (daysLeftEl) {
      daysLeftEl.textContent = trialExpired ? '0 Quotes Remaining (Upgrade Required)' : '1 Complimentary Estimate Remaining';
      daysLeftEl.style.color = trialExpired ? '#EF4444' : '#D97706';
    }
    if (expiryAlertBadge) {
      expiryAlertBadge.textContent = trialExpired ? 'EXPIRED' : 'TRIAL PASS';
      expiryAlertBadge.style.color = trialExpired ? '#EF4444' : '#D97706';
      expiryAlertBadge.style.background = trialExpired ? '#FEF2F2' : '#FFFBEB';
    }
    [badgeSilver, badgeGold, badgePlat, badgeDiam].forEach(b => { if (b) b.style.display = 'none'; });
    [cardSilver, cardGold, cardPlat, cardDiam].forEach(c => { if (c) c.style.borderColor = '#CBD5E1'; });
    return;
  }

  const userPlan = (user && user.plan) ? user.plan : '💎 Diamond Plan (₹ 1,00,000 / Lifetime)';
  const planInfo = getPlanDetails(userPlan);

  if (planTitleEl) {
    planTitleEl.textContent = `${planInfo.name}`;
    planTitleEl.style.color = planInfo.color;
  }
  if (planSubtextEl) planSubtextEl.textContent = `Paid via Razorpay (${(user && user.paymentId) || 'pay_rzp_lifetime_granvella'}) • 100% Studio Access Active`;

  if (badgeMain) {
    badgeMain.textContent = planInfo.badge;
    badgeMain.style.color = planInfo.color;
  }

  if (planInfo.key === 'diamond') {
    if (expiryEl) { expiryEl.textContent = 'LIFETIME (NO EXPIRY)'; expiryEl.style.color = '#7E22CE'; }
    if (daysLeftEl) { daysLeftEl.textContent = '∞ Unlimited Permanent Access'; daysLeftEl.style.color = '#7E22CE'; }
  } else {
    const expiry = (user && user.expiryDate) || '2026-09-20';
    if (expiryEl) { expiryEl.textContent = `${expiry}`; expiryEl.style.color = 'var(--accent-gold)'; }
    const diffDays = Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeftEl) { daysLeftEl.textContent = `${diffDays > 0 ? diffDays : 0} Days Remaining`; daysLeftEl.style.color = 'var(--accent-emerald)'; }
  }

  // Reset Badges
  [badgeSilver, badgeGold, badgePlat, badgeDiam].forEach(b => { if (b) b.style.display = 'none'; });
  [cardSilver, cardGold, cardPlat, cardDiam].forEach(c => { if (c) c.style.borderColor = '#CBD5E1'; });

  if (planInfo.key === 'diamond') {
    if (badgeDiam) badgeDiam.style.display = 'inline-block';
    if (cardDiam) cardDiam.style.borderColor = '#7E22CE';
  } else if (planInfo.key === 'platinum') {
    if (badgePlat) badgePlat.style.display = 'inline-block';
    if (cardPlat) cardPlat.style.borderColor = '#0284C7';
  } else if (planInfo.key === 'gold') {
    if (badgeGold) badgeGold.style.display = 'inline-block';
    if (cardGold) cardGold.style.borderColor = 'var(--accent-gold)';
  } else {
    if (badgeSilver) badgeSilver.style.display = 'inline-block';
    if (cardSilver) cardSilver.style.borderColor = '#475569';
  }
  return;
}

function _unusedSubViewPlaceholder() {

  const planTitleEl = document.getElementById('workspacePlanTitle');
  const planSubtextEl = document.getElementById('workspacePlanSubtext');
  const expiryEl = document.getElementById('workspacePlanExpiry');
  const daysLeftEl = document.getElementById('workspacePlanDaysLeft');
  const badgeMain = document.getElementById('workspaceActiveBadge');

  const cardSilver = document.getElementById('cardPlanSilver');
  const cardGold = document.getElementById('cardPlanGold');
  const cardPlat = document.getElementById('cardPlanPlatinum');
  const cardDiam = document.getElementById('cardPlanDiamond');

  const badgeSilver = document.getElementById('badgePlanSilver');
  const badgeGold = document.getElementById('badgePlanGold');
  const badgePlat = document.getElementById('badgePlanPlatinum');
  const badgeDiam = document.getElementById('badgePlanDiamond');

  if (planTitleEl) planTitleEl.textContent = `${user.plan || planInfo.name}`;
  if (planSubtextEl) planSubtextEl.textContent = `Paid via Razorpay (${user.paymentId || 'pay_verified'}) • 100% Studio Access Active`;

  if (badgeMain) {
    badgeMain.textContent = planInfo.badge;
    badgeMain.style.color = planInfo.color;
  }

  if (planInfo.key === 'diamond') {
    if (expiryEl) expiryEl.textContent = 'LIFETIME (NO EXPIRY)';
    if (daysLeftEl) { daysLeftEl.textContent = '∞ Unlimited Days'; daysLeftEl.style.color = '#7E22CE'; }
  } else {
    const expiry = user.expiryDate || '2026-09-20';
    if (expiryEl) expiryEl.textContent = `${expiry}`;
    const diffDays = Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeftEl) { daysLeftEl.textContent = `${diffDays > 0 ? diffDays : 0} Days Remaining`; daysLeftEl.style.color = 'var(--accent-emerald)'; }
  }

  // Reset Badges
  [badgeSilver, badgeGold, badgePlat, badgeDiam].forEach(b => { if (b) b.style.display = 'none'; });
  [cardSilver, cardGold, cardPlat, cardDiam].forEach(c => { if (c) c.style.borderColor = '#CBD5E1'; });

  if (planInfo.key === 'diamond') {
    if (badgeDiam) badgeDiam.style.display = 'inline-block';
    if (cardDiam) cardDiam.style.borderColor = '#7E22CE';
  } else if (planInfo.key === 'platinum') {
    if (badgePlat) badgePlat.style.display = 'inline-block';
    if (cardPlat) cardPlat.style.borderColor = '#0284C7';
  } else if (planInfo.key === 'gold') {
    if (badgeGold) badgeGold.style.display = 'inline-block';
    if (cardGold) cardGold.style.borderColor = 'var(--accent-gold)';
  } else {
    if (badgeSilver) badgeSilver.style.display = 'inline-block';
    if (cardSilver) cardSilver.style.borderColor = '#475569';
  }
}


function approveSignupRequest(reqId) {
  const req = db.signupRequests.find(r => r.id === reqId);
  if (!req) return;

  req.status = 'Approved';
  db.approvedUsers.unshift({
    name: req.name,
    studio: req.studio,
    tagline: req.tagline || 'Architectural Interior Design',
    email: req.email,
    phone: req.phone,
    address: req.address || `${req.city}, Gujarat`,
    city: req.city,
    gst: req.gst || '',
    currency: req.currency || '₹',
    logo: req.logo || '',
    signature: req.signature || '',
    password: req.password,
    plan: 'Pro Studio',
    joinDate: new Date().toISOString().split('T')[0],
    status: 'Approved'
  });

  db.signupRequests = db.signupRequests.filter(r => r.id !== reqId);
  saveDatabase();
  renderAdminPanel();
  showToast('Studio Approved', `Studio "${req.studio}" (Owner: ${req.name}) has been approved!`, 'success');
}


function toggleStudioActivation(email) {
  const user = db.approvedUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return;

  if (user.status === 'Deactivated') {
    user.status = 'Approved';
    showToast('Studio Activated', `✅ Studio "${user.studio}" (${user.email}) has been re-activated!`, 'success');
  } else {
    user.status = 'Deactivated';
    showToast('Studio Deactivated', `🚫 Studio "${user.studio}" (${user.email}) has been deactivated! Login access is blocked.`, 'info');
  }

  saveDatabase();
  renderAdminPanel();
}

function deleteStudioAccount(email) {
  const user = db.approvedUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return;

  showConfirm(
    'Delete Studio Account',
    `Are you sure you want to permanently delete studio "${user.studio}" (${user.email})? This action cannot be undone.`,
    () => {
      db.approvedUsers = db.approvedUsers.filter(u => u.email.toLowerCase() !== email.toLowerCase());
      saveDatabase();
      renderAdminPanel();
      showToast('Studio Deleted', `🗑️ Studio "${user.studio}" has been permanently removed.`, 'info');
    },
    '🗑️'
  );
}

function rejectSignupRequest(reqId) {
  showConfirm('Reject Studio Request', 'Are you sure you want to reject and remove this studio request?', () => {
    db.signupRequests = db.signupRequests.filter(r => r.id !== reqId);
    saveDatabase();
    renderAdminPanel();
    showToast('Request Dismissed', 'Signup request has been rejected.', 'info');
  }, '✗');
}


function deactivateStudio(email) {
  const user = db.approvedUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return;

  showConfirm('Deactivate Studio Account', `Are you sure you want to deactivate "${user.studio}" (${user.name})? The user will be blocked from logging in.`, () => {
    user.status = 'Deactivated';
    saveDatabase();
    renderAdminPanel();
    showToast('Studio Deactivated', `Studio "${user.studio}" has been deactivated and blocked from logging in.`, 'info');
  }, '⏸️');
}

function reactivateStudio(email) {
  const user = db.approvedUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return;

  user.status = 'Approved';
  saveDatabase();
  renderAdminPanel();
  showToast('Studio Reactivated', `Studio "${user.studio}" is now active and can log in!`, 'success');
}

function deleteStudioAccount(email) {
  const user = db.approvedUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return;

  showConfirm('Delete Studio Account', `Are you sure you want to permanently delete studio "${user.studio}"? This cannot be undone.`, () => {
    db.approvedUsers = db.approvedUsers.filter(u => u.email.toLowerCase() !== email.toLowerCase());
    saveDatabase();
    renderAdminPanel();
    showToast('Studio Deleted', `Studio "${user.studio}" account has been removed.`, 'info');
  }, '🗑️');
}


function triggerRazorpayCheckoutFromModal() {
  closeCompulsoryRazorpayModal();
  const planType = (pendingRegistrationStudioData && pendingRegistrationStudioData.planType) || 'silver';
  launchRazorpayStandardCheckout(planType, pendingRegistrationStudioData);
}

function renderAdminPanel() {
  ensurePermanentAccounts();

  const approvedTable = document.getElementById('adminApprovedStudiosBody');
  const inquiriesTable = document.getElementById('adminContactInquiriesBody');
  const inquiriesBadge = document.getElementById('adminInquiriesBadge');

  const activeCountEl = document.getElementById('adminActiveCount');
  const deactCountEl = document.getElementById('adminDeactivatedCount');
  const quotesCountEl = document.getElementById('adminQuotesCount');
  const pipelineValEl = document.getElementById('adminPipelineVal');

  let totalActive = 0;
  let totalDeactivated = 0;
  let totalPlatformQuotes = 0;
  let totalRevenue = 0;

  // Calculate platform quotes from all datastores
  if (db.studioDatastores) {
    Object.values(db.studioDatastores).forEach(store => {
      if (store && store.quotations) {
        totalPlatformQuotes += store.quotations.length;
      }
    });
  }

  // 1. RENDER APPROVED STUDIOS & SUBSCRIPTION DIRECTORY
  if (approvedTable) {
    approvedTable.innerHTML = '';
    const users = db.approvedUsers || [];

    users.forEach(user => {
      const isTrial = isUserTrial(user);
      const isLifetime = !isTrial && (user.plan && (user.plan.includes('Lifetime') || user.plan.includes('Diamond')));
      const userStore = db.studioDatastores && db.studioDatastores[user.email.toLowerCase()];
      const quotesCount = (userStore && userStore.quotations && userStore.quotations.length) || 0;
      const trialExpired = isTrial && (user.trialExpired || quotesCount >= 1 || (user.quotesCreated && user.quotesCreated >= 1));

      // Calculate revenue & active status
      const userAmount = user.amount || 0;
      totalRevenue += userAmount;

      const isDeactivated = user.status === 'Deactivated' || user.status === 'Suspended' || trialExpired;
      if (isDeactivated) {
        totalDeactivated++;
      } else {
        totalActive++;
      }

      // Purchase count & history
      const purchaseCount = user.purchasesCount || (userAmount > 0 ? 1 : 0);
      const purchaseBadge = isTrial
        ? `<span class="badge badge-draft" style="font-size: 0.7rem;">Free Trial (0 Paid)</span>`
        : `<span class="badge badge-approved" style="font-size: 0.7rem; background: #EEF2FF; color: #4338CA; border: 1px solid #C7D2FE;">🛒 ${purchaseCount}x Purchase${purchaseCount > 1 ? 's' : ''} (₹ ${formatINR(userAmount)})</span>`;

      // Status badge
      let statusHtml = '<span class="badge badge-approved">🟢 ACTIVE</span>';
      if (user.status === 'Deactivated') {
        statusHtml = '<span class="badge badge-danger">🚫 DEACTIVATED</span>';
      } else if (trialExpired) {
        statusHtml = '<span class="badge badge-danger" style="background: #FEF2F2; color: #DC2626; border: 1px solid #FCA5A5;">⚠️ TRIAL EXPIRED</span>';
      } else if (isTrial) {
        statusHtml = '<span class="badge badge-gold">🎁 TRIAL ACTIVE (1 Left)</span>';
      }

      // Plan display
      let planDisplay = user.plan || '💎 Diamond Plan (Lifetime)';
      if (isTrial) {
        planDisplay = trialExpired ? '⚠️ Free Trial Expired (1/1 Quote Used)' : '🎁 Free Trial (1 Quote)';
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <strong style="color: var(--text-primary); font-size: 0.95rem;">${user.studio || user.name}</strong>
          <div style="font-size: 0.75rem; color: var(--text-secondary);">${user.name} • ${user.city || 'Gujarat'}</div>
        </td>
        <td>
          <div style="font-size: 0.8rem; font-weight: 700;">${user.email}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${user.phone || '—'}</div>
        </td>
        <td>
          <strong style="color: ${isTrial ? (trialExpired ? '#EF4444' : '#D97706') : 'var(--accent-gold)'}; font-size: 0.85rem;">
            ${planDisplay}
          </strong>
          <div style="font-size: 0.725rem; color: var(--text-muted); font-family: monospace;">Ref: ${user.paymentId || 'pay_verified'}</div>
        </td>
        <td>
          ${purchaseBadge}
          <div style="font-size: 0.725rem; color: var(--text-muted); margin-top: 0.2rem;">Total Quotes: <strong>${quotesCount}</strong></div>
        </td>
        <td>
          <div style="font-size: 0.8rem; font-weight: 700; color: ${isLifetime ? '#7E22CE' : 'var(--text-primary)'};">
            ${isLifetime ? '∞ LIFETIME' : (user.expiryDate || '2026-09-20')}
          </div>
          <div style="font-size: 0.725rem; color: var(--text-secondary);">Joined: ${user.joinDate || '2026-07-01'}</div>
        </td>
        <td>${statusHtml}</td>
        <td>
          <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
            <button class="btn btn-gold btn-xs" onclick="enterStudioAsAdmin('${user.studio || user.name}')" title="Enter Studio Workspace">
              🏢 Enter
            </button>
            <button class="btn btn-outline btn-xs" onclick="toggleStudioActivation('${user.email}')" title="Toggle Active/Deactivated">
              ${user.status === 'Deactivated' ? '✓ Activate' : '⏸️ Block'}
            </button>
            <button class="btn btn-danger btn-xs" onclick="deleteStudioAccount('${user.email}')" title="Delete Account">
              🗑️
            </button>
          </div>
        </td>
      `;
      approvedTable.appendChild(tr);
    });
  }

  // 2. RENDER CONTACT INQUIRIES
  if (inquiriesTable) {
    inquiriesTable.innerHTML = '';
    const inquiries = db.contactInquiries || [];
    if (inquiriesBadge) inquiriesBadge.textContent = `${inquiries.length} INQUIRIES`;

    if (inquiries.length === 0) {
      inquiriesTable.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 1.5rem;">No contact inquiries received yet.</td></tr>`;
    } else {
      inquiries.forEach((inq, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><span style="font-size: 0.75rem; color: var(--text-muted);">${inq.date || 'Today'}</span></td>
          <td><strong>${inq.name}</strong></td>
          <td>${inq.studio || '—'}</td>
          <td><a href="mailto:${inq.email}" style="color: var(--accent-gold); font-size: 0.8rem;">${inq.email}</a></td>
          <td><a href="tel:${inq.phone}" style="color: var(--text-primary); font-size: 0.8rem;">${inq.phone}</a></td>
          <td>${inq.city || '—'}</td>
          <td><span class="badge badge-gold" style="font-size: 0.7rem;">${inq.requirement || 'Studio OS'}</span></td>
          <td style="max-width: 200px; font-size: 0.75rem; color: var(--text-secondary);">${inq.message || 'Inquiry regarding Interior Automate license.'}</td>
          <td>
            <button class="btn btn-danger btn-xs" onclick="deleteContactInquiry(${idx})">🗑️</button>
          </td>
        `;
        inquiriesTable.appendChild(tr);
      });
    }
  }

  // Update Summary KPI Numbers
  if (activeCountEl) activeCountEl.textContent = totalActive;
  if (deactCountEl) deactCountEl.textContent = totalDeactivated;
  if (quotesCountEl) quotesCountEl.textContent = totalPlatformQuotes;
  if (pipelineValEl) pipelineValEl.textContent = `₹ ${formatINR(totalRevenue)}`;
}

function deleteContactInquiry(index) {
  if (db.contactInquiries && db.contactInquiries[index]) {
    db.contactInquiries.splice(index, 1);
    saveDatabase();
    renderAdminPanel();
    showToast('Inquiry Deleted', 'Contact inquiry removed from database.', 'info');
  }
}


function enterStudioAsAdmin(studioName) {
  db.studioProfile.name = studioName;
  db.currentUser = {
    name: `Admin (Viewing ${studioName})`,
    email: 'adminfenilpatel@gmail.com',
    studio: studioName,
    role: 'studio'
  };
  saveDatabase();
  showPage('pageWorkspace');
  showToast('Studio Mode', `Switched into ${studioName} Workspace.`, 'info');
}

function switchView(viewName) {
  closeMobileSidebar();
  document.querySelectorAll('.view-pane').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.menu-item-link').forEach(el => el.classList.remove('active'));

  const targetPane = document.getElementById(`view-${viewName}`);
  if (targetPane) targetPane.classList.add('active');

  const activeLink = document.querySelector(`.menu-item-link[data-view="${viewName}"]`);
  if (activeLink) activeLink.classList.add('active');

  const headerTitle = document.getElementById('headerTitleText');
  const headerSub = document.getElementById('headerSubtitleText');
  const titles = {
    dashboard: { title: 'Studio Dashboard', sub: 'Welcome to Interior Automate — Next-Gen Studio OS' },
    leads: { title: 'Leads & CRM Pipeline', sub: 'Manage client inquiries, site visits, and proposal stages' },
    quotations: { title: 'Smart Quotations & Estimates', sub: 'Generate, revise, and export architectural estimates' },
    editor: { title: 'Quotation Builder & Editor', sub: `Editing Proposal ${currentEditQuoteId}` },
    milestones: { title: 'Project Milestones & Payment Analytics', sub: 'Comprehensive analysis of collections and project stage receipts' },
    templates: { title: 'Pre-Configured BHK Templates', sub: 'Add, edit, or customize architectural package templates' },
    decor: { title: 'Decor & Furniture Catalog', sub: 'Master rates for cabinetry, doors, wardrobes, and furniture' },
    materials: { title: 'Finish Materials Matrix', sub: 'Specifications for Marine Ply, Hardware, Paints & Laminates' },
    offers: { title: 'Offers & Discounts', sub: 'Manage promotional coupons applicable inside Quotation Builder' },
    'studio-profile': { title: 'Studio Profile & White-label Branding', sub: 'Configure your company details and logo for PDF estimates' },
    pricing: { title: 'SaaS Plans & Subscription', sub: 'Select your Interior Automate studio license' }
  };

  if (titles[viewName]) {
    if (headerTitle) headerTitle.textContent = titles[viewName].title;
    if (headerSub) headerSub.textContent = titles[viewName].sub;
  }

  if (viewName === 'dashboard') renderDashboard();
  if (viewName === 'leads') renderLeadsCRM();
  if (viewName === 'quotations') renderQuotationsList();
  if (viewName === 'editor') renderQuotationEditor();
  if (viewName === 'milestones') renderMilestoneTracker();
  if (viewName === 'templates') renderTemplatesGrid();
  if (viewName === 'decor') renderDecorCatalog();
  if (viewName === 'materials') renderMaterialsMatrix();
  if (viewName === 'offers') renderOffers();
  if (viewName === 'studio-profile') loadStudioProfileForm();
  if (viewName === 'pricing') updateWorkspaceSubscriptionView();
}

function updateHeaderAndSidebar() {
  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  const user = db.currentUser || {};
  
  const sidebarName = document.getElementById('sidebarStudioNameDisplay');
  if (sidebarName) sidebarName.textContent = profile.name;

  const dashStudioName = document.getElementById('dashStudioName');
  if (dashStudioName) dashStudioName.textContent = profile.name;

  const dashStudioTagline = document.getElementById('dashStudioTagline');
  if (dashStudioTagline) dashStudioTagline.textContent = profile.tagline;

  const docModalBrand = document.getElementById('docModalBrandName');
  if (docModalBrand) docModalBrand.textContent = profile.name;

  // Determine Active Plan Details
  const isTrial = isUserTrial(user);
  const planRaw = isTrial ? 'Free Trial (1 Quote Included)' : (user.plan || profile.plan || '💎 Diamond Plan (Lifetime)');
  const quotesCount = (db.quotations && db.quotations.length) || 0;
  const trialExpired = isTrial && (user && (user.trialExpired || quotesCount >= 1 || (user.quotesCreated && user.quotesCreated >= 1)));
  const expiry = user.expiryDate || (isTrial ? '14-Day Free Trial' : '2099-12-31');
  const isLifetime = !isTrial && (expiry === '2099-12-31' || planRaw.toLowerCase().includes('lifetime') || planRaw.toLowerCase().includes('diamond'));
  
  // Format Large Display Title
  let planDisplayTitle = '💎 DIAMOND ROYAL PLAN — PERMANENT LIFETIME ACCESS';
  let planSubText = 'Unlimited 3D Room Estimates • 18% GST Engine • WhatsApp CRM • No Expiry';
  let planExpiryText = '● ACTIVE • PERMANENT LIFETIME (NO EXPIRY)';
  let shortBadge = '💎 DIAMOND LIFETIME';

  if (trialExpired) {
    planDisplayTitle = '⚠️ FREE TRIAL EXPIRED — 1/1 QUOTE LIMIT USED';
    planSubText = 'તમારો ૧ ફ્રી ક્વોટેશનનો ટ્રાયલ ક્વોટા પૂરો થઈ ગયો છે. અનલિમિટેડ ક્વોટેશન માટે પ્લાન અપગ્રેડ કરો.';
    planExpiryText = '❌ TRIAL EXPIRED • UPGRADE PLAN REQUIRED';
    shortBadge = '⚠️ TRIAL EXPIRED';
  } else if (isTrial) {
    planDisplayTitle = '🎁 FREE TRIAL PASS — 1 COMPLIMENTARY QUOTE';
    planSubText = 'Trial Account Active (1 Free Quotation Included). Upgrade to Silver, Gold, Platinum or Diamond anytime.';
    planExpiryText = '● 1 FREE ESTIMATE REMAINING';
    shortBadge = '🎁 TRIAL (1 LEFT)';
  } else if (planRaw.toLowerCase().includes('silver')) {
    planDisplayTitle = '🥈 PRO SILVER PLAN — MONTHLY ACCESS';
    planSubText = 'Full 3D Quotation Suite • Standard Tax Engine • WhatsApp Client CRM';
    planExpiryText = `● ACTIVE • VALID UNTIL ${expiry}`;
    shortBadge = '🥈 PRO SILVER';
  } else if (planRaw.toLowerCase().includes('gold')) {
    planDisplayTitle = '🥇 PRO GOLD PLAN — ANNUAL PASS (365 DAYS)';
    planSubText = 'Unlimited Estimates • Studio Logo & Seal Branding • 1-Click WhatsApp CRM';
    planExpiryText = `● ACTIVE • VALID UNTIL ${expiry}`;
    shortBadge = '🥇 PRO GOLD';
  } else if (planRaw.toLowerCase().includes('platinum')) {
    planDisplayTitle = '💍 PLATINUM DECADE PLAN — 10 YEARS ACCESS';
    planSubText = '10-Year Cloud Vault • Multi-Device Team Sync • All Future Module Releases';
    planExpiryText = `● ACTIVE • VALID UNTIL ${expiry}`;
    shortBadge = '💍 PLATINUM DECADE';
  }

  // Update Large Bold Banner in Dashboard
  const elPlanTitle = document.getElementById('dashUserPlanTitle');
  if (elPlanTitle) elPlanTitle.innerHTML = planDisplayTitle;

  const elPlanExpiry = document.getElementById('dashUserPlanExpiry');
  if (elPlanExpiry) elPlanExpiry.innerHTML = planExpiryText;

  const elPlanSub = document.getElementById('dashUserPlanSubtitle');
  if (elPlanSub) elPlanSub.textContent = planSubText;

  // Update Header & Sidebar Badges
  const elHeaderBadge = document.getElementById('headerUserPlanBadge');
  if (elHeaderBadge) elHeaderBadge.textContent = shortBadge;

  const elSidebarBadge = document.getElementById('sidebarPlanBadge');
  if (elSidebarBadge) elSidebarBadge.textContent = shortBadge;
}


function openLatestOrSmartQuote() {
  if (db.quotations && db.quotations.length > 0) {
    openQuotationModal(db.quotations[0].id);
  } else {
    openSmartQuoteModal();
  }
}

function editLatestOrNewQuote() {
  if (db.quotations && db.quotations.length > 0) {
    editQuotation(db.quotations[0].id);
  } else {
    openCreateQuoteModal();
  }
}

// DASHBOARD
function renderDashboard() {
  updateHeaderAndSidebar();

  const leadsCount = db.leads.length;
  const quotesCount = db.quotations.length;
  
  let totalPipelineValue = 0;
  let totalCollectedValue = 0;

  db.quotations.forEach(q => {
    const netTotal = calculateQuoteNetTotal(q);
    totalPipelineValue += netTotal;
    if (q.paidMilestones && q.paidMilestones.length > 0) {
      q.paidMilestones.forEach(mIndex => {
        const term = DEFAULT_PAYMENT_TERMS[mIndex];
        if (term) totalCollectedValue += (netTotal * term.percent) / 100;
      });
    }
  });

  const elLeads = document.getElementById('metricLeadsCount');
  if (elLeads) elLeads.textContent = leadsCount;

  const elQuotes = document.getElementById('metricQuotesCount');
  if (elQuotes) elQuotes.textContent = quotesCount;

  const elTotal = document.getElementById('metricTotalValue');
  if (elTotal) elTotal.textContent = `₹ ${(totalPipelineValue / 100000).toFixed(2)} Lakhs`;

  const elCollected = document.getElementById('metricCollectedValue');
  if (elCollected) elCollected.textContent = `₹ ${(totalCollectedValue / 100000).toFixed(2)} Lakhs`;

  // Update Dynamic Studio Card
  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  const latestQuote = (db.quotations && db.quotations.length > 0) ? db.quotations[0] : null;
  const elClient = document.getElementById('dashPrimaryClient');
  if (elClient) elClient.textContent = latestQuote ? (latestQuote.client || 'Valued Client') : (profile.owner || 'Studio Owner');

  const elLatest = document.getElementById('dashLatestEstimate');
  if (elLatest) elLatest.textContent = latestQuote ? `${latestQuote.id} (${latestQuote.revision || 'R0'})` : 'No Quotation Yet';

  const elLoc = document.getElementById('dashLocation');
  if (elLoc) elLoc.textContent = latestQuote ? (latestQuote.address || profile.city || 'Gujarat') : (profile.city || 'Gujarat');

  const tableBody = document.getElementById('dashRecentLeadsBody');
  if (tableBody) {
    tableBody.innerHTML = '';
    if (!db.leads || db.leads.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">No active leads found (0). Click "+ Add Lead" to start tracking clients!</td></tr>';
    } else {
      db.leads.slice(0, 5).forEach(lead => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${lead.name}</strong></td>
        <td>${lead.scope || 'Interior Work'}</td>
        <td><a href="tel:${lead.phone}" style="color: inherit; text-decoration: none;">${lead.phone}</a></td>
        <td>${getStageBadge(lead.stage || 'inquiry')}</td>
        <td>
          <button class="btn btn-outline btn-xs" onclick="openLeadQuotes('${lead.id}')">View</button>
          <button class="btn btn-gold btn-xs" onclick="openWhatsAppModal('${lead.id}')">WhatsApp</button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
    }
  }
}

function getStageBadge(stage) {
  switch (stage) {
    case 'approved': return '<span class="badge badge-approved">Approved</span>';
    case 'design': return '<span class="badge badge-gold">3D Design</span>';
    case 'site_visit': return '<span class="badge badge-exec">Site Visit</span>';
    case 'estimate': return '<span class="badge badge-pending">Estimate Sent</span>';
    case 'execution': return '<span class="badge badge-approved">In Execution</span>';
    default: return '<span class="badge badge-draft">New Inquiry</span>';
  }
}

// CRM LEADS
function renderLeadsCRM() {
  const kanbanContainer = document.getElementById('crmKanbanContainer');
  if (!kanbanContainer) return;

  const stages = [
    { key: 'inquiry', title: 'New Inquiries', badgeClass: 'badge-draft' },
    { key: 'site_visit', title: 'Site Visits', badgeClass: 'badge-exec' },
    { key: 'design', title: '3D & Estimate', badgeClass: 'badge-gold' },
    { key: 'approved', title: 'Approved / Won', badgeClass: 'badge-approved' }
  ];

  kanbanContainer.innerHTML = '';

  stages.forEach(stage => {
    const stageLeads = db.leads.filter(l => (l.stage || 'inquiry') === stage.key);
    const col = document.createElement('div');
    col.className = 'kanban-col';
    col.innerHTML = `
      <div class="kanban-col-header">
        <span class="kanban-col-title">${stage.title}</span>
        <span class="kanban-count-pill">${stageLeads.length}</span>
      </div>
      <div class="kanban-cards-list">
        ${stageLeads.map(lead => `
          <div class="lead-kanban-card">
            <div class="lead-card-name">${lead.name}</div>
            <div class="lead-card-scope">${lead.scope}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.5rem;">📍 ${lead.address}</div>
            <div class="lead-card-footer">
              <select onchange="updateLeadStage('${lead.id}', this.value)" class="form-control" style="font-size: 0.7rem; padding: 0.2rem 0.4rem; width: auto;">
                <option value="inquiry" ${lead.stage === 'inquiry' ? 'selected' : ''}>Inquiry</option>
                <option value="site_visit" ${lead.stage === 'site_visit' ? 'selected' : ''}>Site Visit</option>
                <option value="design" ${lead.stage === 'design' ? 'selected' : ''}>3D Design</option>
                <option value="approved" ${lead.stage === 'approved' ? 'selected' : ''}>Approved</option>
              </select>
              <div class="lead-card-actions">
                <button class="btn btn-outline btn-xs" onclick="openWhatsAppModal('${lead.id}')" title="Chat on WhatsApp">💬</button>
                <button class="btn btn-gold btn-xs" onclick="openCreateQuoteForLead('${lead.id}')" title="New Estimate">+ Quote</button>
              </div>
            </div>
          </div>
        `).join('')}
        ${stageLeads.length === 0 ? '<div style="font-size: 0.75rem; color: var(--text-muted); text-align: center; margin-top: 1rem;">No clients in this stage</div>' : ''}
      </div>
    `;
    kanbanContainer.appendChild(col);
  });

  const tableBody = document.getElementById('leadsTableBody');
  if (tableBody) {
    tableBody.innerHTML = '';
    db.leads.forEach(lead => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${lead.id}</strong></td>
        <td><strong>${lead.name}</strong></td>
        <td>${lead.scope}</td>
        <td><a href="tel:${lead.phone}" style="color: inherit; text-decoration: none;">${lead.phone}</a></td>
        <td>${lead.address}</td>
        <td>${getStageBadge(lead.stage || 'inquiry')}</td>
        <td>
          <button class="btn btn-outline btn-xs" onclick="openWhatsAppModal('${lead.id}')">WhatsApp</button>
          <button class="btn btn-gold btn-xs" onclick="openCreateQuoteForLead('${lead.id}')">+ Quote</button>
          <button class="btn btn-danger btn-xs" onclick="deleteLead('${lead.id}')">Delete</button>
        </td>
      `;
      tableBody.appendChild(tr);
    });
  }
}

function updateLeadStage(leadId, newStage) {
  const lead = db.leads.find(l => l.id === leadId);
  if (lead) {
    lead.stage = newStage;
    saveDatabase();
    renderLeadsCRM();
    renderDashboard();
    showToast('Lead Updated', `${lead.name} moved to ${newStage.toUpperCase()}`, 'info');
  }
}

function sendWhatsApp(phone, clientName) {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const studioName = (db.studioProfile && db.studioProfile.name) || 'Interior Automate';
  const msg = encodeURIComponent(`Hello ${clientName}, greetings from ${studioName}! We are ready with your customized architectural interior estimate & 3D layout plan. Let us know when we can review it.`);
  window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
}

function openNewLeadModal() {
  document.getElementById('newLeadModal').classList.add('active');
}

function closeNewLeadModal() {
  document.getElementById('newLeadModal').classList.remove('active');
}

function createNewLead(event) {
  event.preventDefault();
  const name = document.getElementById('leadName').value.trim();
  const phone = document.getElementById('leadPhone').value.trim();
  const email = document.getElementById('leadEmail').value.trim();
  const address = document.getElementById('leadAddress').value.trim();
  const scope = document.getElementById('leadScope').value.trim();
  const stage = document.getElementById('leadStage').value;

  const newId = `LEAD-00${db.leads.length + 1}`;
  const newLead = {
    id: newId,
    name,
    phone,
    email,
    address,
    scope,
    stage,
    date: new Date().toISOString().split('T')[0],
    quotationIds: []
  };

  db.leads.unshift(newLead);
  saveDatabase();
  closeNewLeadModal();
  renderLeadsCRM();
  renderDashboard();
  showToast('Lead Created', `Client ${name} has been added to CRM pipeline!`, 'success');
}

function deleteLead(leadId) {
  showConfirm('Delete Client Lead', 'Are you sure you want to remove this client from CRM?', () => {
    db.leads = db.leads.filter(l => l.id !== leadId);
    saveDatabase();
    renderLeadsCRM();
    renderDashboard();
    showToast('Lead Deleted', 'Client removed from pipeline.', 'info');
  }, '🗑️');
}

function openLeadQuotes(leadId) {
  const lead = db.leads.find(l => l.id === leadId);
  if (lead && lead.quotationIds && lead.quotationIds.length > 0) {
    editQuotation(lead.quotationIds[0]);
  } else {
    openCreateQuoteForLead(leadId);
  }
}

function openCreateQuoteForLead(leadId) {
  const lead = db.leads.find(l => l.id === leadId);
  if (lead) {
    document.getElementById('newClientName').value = lead.name;
    document.getElementById('newPhone').value = lead.phone;
    document.getElementById('newAddress').value = lead.address;
    document.getElementById('newScope').value = lead.scope;
  }
  openCreateQuoteModal();
}


function toggleQuoteGST(isChecked) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (!quote) return;

  quote.includeGST = Boolean(isChecked);
  saveDatabase();

  const label = document.getElementById('gstStatusLabel');
  if (label) {
    if (quote.includeGST) {
      label.textContent = '18% GST INCLUDED';
      label.style.color = '#B48C36';
    } else {
      label.textContent = 'GST EXEMPTED (0%)';
      label.style.color = 'var(--text-muted)';
    }
  }

  updateLiveGSTSummary();
  renderQuotationsList();
  showToast('GST Updated', quote.includeGST ? '18% GST (CGST 9% + SGST 9%) applied to proposal.' : 'GST removed (0% Exempted).', 'info');
}

function updateLiveGSTSummary() {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (!quote) return;

  const box = document.getElementById('quoteLiveGSTSummary');
  if (!box) return;

  const rawSubtotal = calculateQuoteGrandTotal(quote);
  let discount = 0;
  if (quote.appliedCoupon) {
    const offer = db.offers.find(o => o.code === quote.appliedCoupon);
    if (offer) {
      discount = offer.type === 'percent' ? Math.round((rawSubtotal * offer.value) / 100) : offer.value;
    }
  }
  const taxable = Math.max(0, rawSubtotal - discount);
  const tax = quote.includeGST ? Math.round(taxable * 0.18) : 0;
  const grand = taxable + tax;

  if (quote.includeGST) {
    box.style.display = 'flex';
    document.getElementById('gstLiveSubtotal').textContent = `₹ ${formatINR(taxable)}`;
    document.getElementById('gstLiveTaxAmt').textContent = `₹ ${formatINR(tax)}`;
    document.getElementById('gstLiveGrandTotal').textContent = `₹ ${formatINR(grand)}`;
  } else {
    box.style.display = 'none';
  }
}

function resetQuoteScopeDefaults() {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (!quote) return;

  quote.scopeInclusions = DEFAULT_SCOPE_INCLUSIONS;
  quote.scopeExclusions = DEFAULT_SCOPE_EXCLUSIONS;
  saveDatabase();

  const elInc = document.getElementById('editScopeInclusions');
  const elExc = document.getElementById('editScopeExclusions');
  if (elInc) elInc.value = quote.scopeInclusions;
  if (elExc) elExc.value = quote.scopeExclusions;

  showToast('Defaults Loaded', 'Loaded standard architectural Scope of Work and Exclusions.', 'success');
}


// ==========================================================================
// SCOPE OF WORK & EXCLUSIONS (DON'TS) MASTER CONTROLLER
// ==========================================================================
function renderScopeMasterView() {
  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  if (!profile.defaultScopeInclusions) profile.defaultScopeInclusions = DEFAULT_SCOPE_INCLUSIONS;
  if (!profile.defaultScopeExclusions) profile.defaultScopeExclusions = DEFAULT_SCOPE_EXCLUSIONS;

  const elInc = document.getElementById('globalMasterInclusions');
  const elExc = document.getElementById('globalMasterExclusions');
  if (elInc) elInc.value = profile.defaultScopeInclusions;
  if (elExc) elExc.value = profile.defaultScopeExclusions;

  const tbody = document.getElementById('scopeMasterQuotesTableBody');
  if (tbody) {
    if (!db.quotations || db.quotations.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 2rem;">No quotations created yet.</td></tr>';
    } else {
      tbody.innerHTML = db.quotations.map(q => `
        <tr>
          <td><strong>${q.id}</strong></td>
          <td><strong>${q.client}</strong><div style="font-size: 0.75rem; color: var(--text-secondary);">${q.address}</div></td>
          <td><span class="badge badge-gold">CUSTOMIZED SCOPE</span></td>
          <td><span class="badge ${q.includeGST ? 'badge-approved' : 'badge-draft'}">${q.includeGST ? '18% GST' : 'Exempted'}</span></td>
          <td>
            <div style="display: flex; gap: 0.35rem;">
              <button class="btn btn-gold btn-xs" onclick="editQuotation('${q.id}')">✏️ Edit in Builder</button>
              <button class="btn btn-outline btn-xs" onclick="openQuotationModal('${q.id}')">📄 View PDF</button>
            </div>
          </td>
        </tr>
      `).join('');
    }
  }
}

function saveGlobalScopeMasterDefaults() {
  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  const elInc = document.getElementById('globalMasterInclusions');
  const elExc = document.getElementById('globalMasterExclusions');

  if (elInc) profile.defaultScopeInclusions = elInc.value.trim();
  if (elExc) profile.defaultScopeExclusions = elExc.value.trim();

  saveDatabase();
  showToast('Scope Defaults Saved', '✅ Global default Scope of Work & Exclusions updated successfully!', 'success');
}

function insertClauseToGlobalScope(type, clauseText) {
  const el = document.getElementById(type === 'inc' ? 'globalMasterInclusions' : 'globalMasterExclusions');
  if (!el) return;
  if (el.value.trim().length > 0) {
    el.value += '\n' + clauseText;
  } else {
    el.value = clauseText;
  }
  showToast('Clause Added', `Appended to global ${type === 'inc' ? 'Inclusions' : 'Exclusions'}. Click Save to persist.`, 'info');
}

function appendClauseToActiveQuote(type, clauseText) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (!quote) return;

  const field = type === 'inc' ? 'scopeInclusions' : 'scopeExclusions';
  const el = document.getElementById(type === 'inc' ? 'editScopeInclusions' : 'editScopeExclusions');

  if (!quote[field]) {
    quote[field] = type === 'inc' ? DEFAULT_SCOPE_INCLUSIONS : DEFAULT_SCOPE_EXCLUSIONS;
  }

  quote[field] = quote[field].trim() + '\n' + clauseText;
  if (el) el.value = quote[field];
  saveDatabase();
  showToast('Scope Updated', `Added clause to ${type === 'inc' ? 'Inclusions' : 'Exclusions'}.`, 'success');
}

// SMART QUOTATIONS LIST
function renderQuotationsList() {
  const tableBody = document.getElementById('allQuotesTableBody');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (!db.quotations || db.quotations.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2.5rem;">No quotations created yet (0). Click "+ GENERATE QUOTATION" above to create your first estimate!</td></tr>';
    return;
  }

  db.quotations.forEach(q => {
    const netTotal = calculateQuoteNetTotal(q);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${q.id}</strong></td>
      <td><strong>${q.client}</strong><br><span style="font-size: 0.75rem; color: var(--text-muted);">${q.address}</span></td>
      <td>${q.date}</td>
      <td><span class="badge badge-gold">${q.revision || 'R0'}</span></td>
      <td><span class="badge ${q.status === 'Approved' ? 'badge-approved' : 'badge-pending'}">${q.status || 'Draft'}</span></td>
      <td><strong>₹ ${formatINR(netTotal)}</strong> ${q.appliedCoupon ? `<span class="badge badge-gold" style="font-size:0.6rem;">${q.appliedCoupon}</span>` : ''}</td>
      <td>
        <button class="btn btn-outline btn-xs" onclick="editQuotation('${q.id}')">Edit</button>
        <button class="btn btn-gold btn-xs" onclick="openQuotationModal('${q.id}')">PDF Report</button>
        <button class="btn btn-outline btn-xs" onclick="duplicateQuotation('${q.id}')" title="Clone Quote">Duplicate</button>
        <button class="btn btn-danger btn-xs" onclick="deleteQuotation('${q.id}')">Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function duplicateQuotation(quoteId) {
  if (!checkTrialQuota()) return;
  const quote = db.quotations.find(q => q.id === quoteId);
  if (!quote) return;

  const newId = `GV-2026-0${Math.floor(100 + Math.random() * 900)}`;
  const cloned = JSON.parse(JSON.stringify(quote));
  cloned.id = newId;
  cloned.revision = 'R1';
  cloned.date = new Date().toISOString().split('T')[0];
  cloned.status = 'Draft';
  cloned.paidMilestones = [];

  if (!checkTrialQuota()) return;
  db.quotations.unshift(cloned);

  if (db.currentUser && isUserTrial(db.currentUser)) {
    db.currentUser.quotesCreated = (db.currentUser.quotesCreated || 0) + 1;
    db.currentUser.trialExpired = true;
  }

  saveDatabase();
  renderQuotationsList();
  renderDashboard();
  showToast('Quotation Duplicated', `Created duplicate proposal ${newId} (Revision R1)`, 'success');
}

function deleteQuotation(quoteId) {
  showConfirm('Delete Quotation', `Are you sure you want to permanently delete quotation ${quoteId}?`, () => {
    db.quotations = db.quotations.filter(q => q.id !== quoteId);
    saveDatabase();
    renderQuotationsList();
    renderDashboard();
    showToast('Quotation Deleted', `Proposal ${quoteId} has been removed.`, 'info');
  }, '🗑️');
}

// 1-CLICK SMART QUOTATION GENERATOR
function openSmartQuoteModal() {
  if (!checkTrialQuota()) return;
  document.getElementById('smartQuoteModal').classList.add('active');
}

function closeSmartQuoteModal() {
  document.getElementById('smartQuoteModal').classList.remove('active');
}

function generateSmartQuotation(event) {
  event.preventDefault();
  const clientName = document.getElementById('smartClientName').value.trim();
  const phone = document.getElementById('smartPhone').value.trim();
  const address = document.getElementById('smartAddress').value.trim();
  const bhkType = document.getElementById('smartBHKType').value;
  const budgetTier = document.getElementById('smartBudgetTier').value;

  const quoteId = `GV-2026-0${Math.floor(100 + Math.random() * 900)}`;
  const dateStr = new Date().toISOString().split('T')[0];

  // Load custom package if configured by designer, or fallback to default
  const pkgKey = `${bhkType}_${budgetTier}`;
  const customPkg = (db.bhkPackages || []).find(p => p.id === pkgKey);
  const pkg = customPkg || getDefaultBHKPackageData(bhkType, budgetTier);

  const sections = JSON.parse(JSON.stringify(pkg.sections));
  const defaultInc = (db.studioProfile && db.studioProfile.defaultScopeInclusions) || DEFAULT_SCOPE_INCLUSIONS;
  const defaultExc = (db.studioProfile && db.studioProfile.defaultScopeExclusions) || DEFAULT_SCOPE_EXCLUSIONS;
  const scopeInclusions = pkg.scopeInclusions || defaultInc;
  const scopeExclusions = pkg.scopeExclusions || defaultExc;

  const newQuote = {
    id: quoteId,
    client: clientName,
    phone,
    address,
    date: dateStr,
    revision: 'R0',
    status: 'Approved',
    appliedCoupon: '',
    includeGST: false,
    paidMilestones: [0],
    scopeInclusions: scopeInclusions,
    scopeExclusions: scopeExclusions,
    sections: sections
  };

  let lead = db.leads.find(l => l.name.toLowerCase() === clientName.toLowerCase());
  if (!lead) {
    lead = {
      id: `LEAD-00${db.leads.length + 1}`,
      name: clientName,
      phone,
      email: '',
      address,
      scope: `${bhkType} (${budgetTier.toUpperCase()}) Interior`,
      stage: 'approved',
      date: dateStr,
      quotationIds: [quoteId]
    };
    db.leads.unshift(lead);
  } else {
    lead.quotationIds.push(quoteId);
  }

  db.quotations.unshift(newQuote);

  if (db.currentUser && isUserTrial(db.currentUser)) {
    db.currentUser.quotesCreated = (db.currentUser.quotesCreated || 0) + 1;
    db.currentUser.trialExpired = true;
  }

  saveDatabase();
  closeSmartQuoteModal();

  editQuotation(quoteId);
  showToast('1-Click Quote Ready', `Generated proposal ${quoteId} using customized ${bhkType} (${budgetTier.toUpperCase()}) template!`, 'success');
  return;
}

// BUILDER / EDITOR WITH COUPONS
function editQuotation(quoteId) {
  currentEditQuoteId = quoteId;
  switchView('editor');
}

function renderQuotationEditor() {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId) || db.quotations[0];
  if (!quote) return;
  currentEditQuoteId = quote.id;

  const heading = document.getElementById('editorHeading');
  if (heading) heading.textContent = `Build & Edit Proposal — ${quote.id} (${quote.client || 'Estimate'})`;

  const elClient = document.getElementById('editClientName');
  const elPhone = document.getElementById('editPhone');
  const elDate = document.getElementById('editDate');
  const elRev = document.getElementById('editRevision');
  const elAddr = document.getElementById('editAddress');

  if (elClient) elClient.value = quote.client || '';
  if (elPhone) elPhone.value = quote.phone || '';
  if (elDate) elDate.value = quote.date || '';
  if (elRev) elRev.value = quote.revision || 'R0';
  if (elAddr) elAddr.value = quote.address || '';

  // Render Coupon Selector
  renderCouponSelector(quote.appliedCoupon);

  // Inclusions & Exclusions fields
  const elInc = document.getElementById('editScopeInclusions');
  const elExc = document.getElementById('editScopeExclusions');
  if (elInc) elInc.value = quote.scopeInclusions || (db.studioProfile && db.studioProfile.defaultScopeInclusions) || DEFAULT_SCOPE_INCLUSIONS;
  if (elExc) elExc.value = quote.scopeExclusions || (db.studioProfile && db.studioProfile.defaultScopeExclusions) || DEFAULT_SCOPE_EXCLUSIONS;

  // GST Toggle & Status setup (Preserve State across Refresh & Switch)
  const gstToggle = document.getElementById('quoteGSTToggle');
  const gstLabel = document.getElementById('gstStatusLabel');
  const isGstOn = Boolean(quote.includeGST === true || quote.includeGST === 'true');
  if (gstToggle) {
    gstToggle.checked = isGstOn;
  }
  if (gstLabel) {
    if (isGstOn) {
      gstLabel.textContent = '18% GST INCLUDED';
      gstLabel.style.color = '#B48C36';
    } else {
      gstLabel.textContent = 'GST EXEMPTED (0%)';
      gstLabel.style.color = 'var(--text-muted)';
    }
  }
  updateLiveGSTSummary();

  const container = document.getElementById('builderSectionsContainer');
  if (!container) return;
  container.innerHTML = '';

  quote.sections.forEach((sec, sIdx) => {
    const secCard = document.createElement('div');
    secCard.className = 'room-section-card';

    let secTotal = 0;
    sec.items.forEach(it => { secTotal += Number(it.amount) || 0; });

    secCard.innerHTML = `
      <div class="room-section-header">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-weight: 800; color: var(--accent-gold); font-size: 0.85rem;">${sec.code || `${sIdx + 1}.00`}</span>
          <input type="text" class="room-title-input" value="${sec.name}" onchange="updateSectionName(${sIdx}, this.value)">
        </div>
        <div style="display: flex; align-items: center; gap: 1rem;">
          <span style="font-weight: 700; font-size: 0.9rem;">₹ ${formatINR(secTotal)}</span>
          <button class="btn btn-danger btn-xs" onclick="deleteSectionFromQuote(${sIdx})">Remove Section</button>
        </div>
      </div>

      <table class="room-items-table">
        <thead>
          <tr>
            <th style="width: 60px;">SR.</th>
            <th>ITEM DESCRIPTION</th>
            <th style="width: 140px;">SIZE / UNIT</th>
            <th style="width: 160px;">MATERIAL FINISH</th>
            <th style="width: 130px;">AMOUNT (₹)</th>
            <th style="width: 50px;"></th>
          </tr>
        </thead>
        <tbody>
          ${sec.items.map((it, iIdx) => `
            <tr>
              <td><input type="text" class="table-input" value="${it.sr || `${sIdx + 1}.0${iIdx + 1}`}" onchange="updateItemField(${sIdx}, ${iIdx}, 'sr', this.value)"></td>
              <td><input type="text" class="table-input" style="font-weight: 600;" value="${it.name}" onchange="updateItemField(${sIdx}, ${iIdx}, 'name', this.value)"></td>
              <td><input type="text" class="table-input" value="${it.size}" onchange="updateItemField(${sIdx}, ${iIdx}, 'size', this.value)"></td>
              <td><input type="text" class="table-input" value="${it.material}" onchange="updateItemField(${sIdx}, ${iIdx}, 'material', this.value)"></td>
              <td><input type="number" class="table-input" style="font-weight: 700; text-align: right;" value="${it.amount}" onchange="updateItemField(${sIdx}, ${iIdx}, 'amount', this.value)"></td>
              <td><button class="close-btn" style="font-size: 1rem; color: #DC2626;" onclick="deleteItemFromSection(${sIdx}, ${iIdx})">&times;</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="room-section-footer">
        <button class="btn btn-outline btn-xs" onclick="addItemToSection(${sIdx})">+ Add Item</button>
        <span style="font-size: 0.8rem; color: var(--text-secondary);">Subtotal: <strong>₹ ${formatINR(secTotal)}</strong></span>
      </div>
    `;
    container.appendChild(secCard);
  });
}

function renderCouponSelector(selectedCoupon) {
  const selector = document.getElementById('quoteCouponSelector');
  const badge = document.getElementById('appliedCouponBadge');
  if (!selector) return;

  selector.innerHTML = '<option value="">-- No Coupon Applied --</option>' +
    db.offers.map(o => `
      <option value="${o.code}" ${o.code === selectedCoupon ? 'selected' : ''}>
        ${o.code} — ${o.title} (${o.type === 'percent' ? `${o.value}% Off` : `₹${formatINR(o.value)} Flat Off`})
      </option>
    `).join('');

  if (selectedCoupon) {
    badge.style.display = 'inline-flex';
    badge.textContent = `APPLIED: ${selectedCoupon}`;
  } else {
    badge.style.display = 'none';
  }
}

function applyCouponToActiveQuote(couponCode) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (!quote) return;

  quote.appliedCoupon = couponCode;
  saveDatabase();

  const badge = document.getElementById('appliedCouponBadge');
  if (couponCode) {
    badge.style.display = 'inline-flex';
    badge.textContent = `APPLIED: ${couponCode}`;
    showToast('Coupon Applied', `Promo coupon "${couponCode}" applied to quotation!`, 'success');
  } else {
    badge.style.display = 'none';
    showToast('Coupon Removed', 'No discount coupon applied.', 'info');
  }
  updateLiveGSTSummary();
}

function updateQuoteMetadata(field, value) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote) {
    quote[field] = value;
    saveDatabase();
  }
}

function updateSectionName(secIdx, value) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote && quote.sections[secIdx]) {
    quote.sections[secIdx].name = value;
    saveDatabase();
  }
}

function updateItemField(secIdx, itemIdx, field, value) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote && quote.sections[secIdx] && quote.sections[secIdx].items[itemIdx]) {
    quote.sections[secIdx].items[itemIdx][field] = field === 'amount' ? Number(value) || 0 : value;
    saveDatabase();
    renderQuotationEditor();
  }
}

function addItemToSection(secIdx) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote && quote.sections[secIdx]) {
    const count = quote.sections[secIdx].items.length + 1;
    quote.sections[secIdx].items.push({
      sr: `${secIdx + 1}.0${count}`,
      name: 'New Custom Item',
      size: "1 Pc",
      material: 'Laminate',
      amount: 10000
    });
    saveDatabase();
    renderQuotationEditor();
    showToast('Item Added', 'New item added to room section.', 'info');
  }
}

function deleteItemFromSection(secIdx, itemIdx) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote && quote.sections[secIdx]) {
    quote.sections[secIdx].items.splice(itemIdx, 1);
    saveDatabase();
    renderQuotationEditor();
  }
}

function addSectionToQuote() {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote) {
    const num = quote.sections.length + 1;
    quote.sections.push({
      code: `${num}.00`,
      name: `NEW ROOM / BALCONY ${num}`,
      items: [
        { sr: `${num}.01`, name: 'Custom Cabinetry / Seating', size: "4' x 2'", material: 'Laminate', amount: 15000 }
      ]
    });
    saveDatabase();
    renderQuotationEditor();
    showToast('Room Section Added', `Added Room ${num}.00 to quotation.`, 'success');
  }
}

function deleteSectionFromQuote(secIdx) {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId);
  if (quote) {
    showConfirm('Delete Room Section', 'Are you sure you want to remove this complete room section?', () => {
      quote.sections.splice(secIdx, 1);
      saveDatabase();
      renderQuotationEditor();
      showToast('Section Removed', 'Room section deleted from quotation.', 'info');
    }, '🗑️');
  }
}

function openCreateQuoteModal() {
  if (!checkTrialQuota()) return;
  const dateInput = document.getElementById('newDate');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
  const modal = document.getElementById('newQuoteModal');
  if (modal) modal.classList.add('active');
}

function closeCreateQuoteModal() {
  document.getElementById('newQuoteModal').classList.remove('active');
}

function createNewQuotation(event) {
  event.preventDefault();
  const client = document.getElementById('newClientName').value.trim();
  const phone = document.getElementById('newPhone').value.trim();
  const address = document.getElementById('newAddress').value.trim();
  const date = document.getElementById('newDate').value;
  const revision = document.getElementById('newRevision').value.trim();

  const newId = `GV-2026-0${Math.floor(100 + Math.random() * 900)}`;

  const newQuote = {
    id: newId,
    client,
    phone,
    address,
    date,
    revision: revision || 'R0',
    status: 'Approved',
    appliedCoupon: '',
    paidMilestones: [0],
    sections: JSON.parse(JSON.stringify(DEFAULT_DB.quotations[0].sections))
  };

  db.quotations.unshift(newQuote);

  if (db.currentUser && isUserTrial(db.currentUser)) {
    db.currentUser.quotesCreated = (db.currentUser.quotesCreated || 0) + 1;
    db.currentUser.trialExpired = true;
  }

  saveDatabase();
  closeCreateQuoteModal();

  editQuotation(newId);
  showToast('Quotation Created', `New proposal ${newId} created for ${client}!`, 'success');
}

// ==========================================================================
// MILESTONES & PAYMENTS (WITH PORTFOLIO ANALYTICS)
// ==========================================================================
function renderMilestoneTracker(selectedQuoteId) {
  // Update Portfolio Analytics
  let totalPortfolio = 0;
  let totalCollected = 0;

  db.quotations.forEach(q => {
    const netTotal = calculateQuoteNetTotal(q);
    totalPortfolio += netTotal;
    if (q.paidMilestones && q.paidMilestones.length > 0) {
      q.paidMilestones.forEach(mIndex => {
        const term = DEFAULT_PAYMENT_TERMS[mIndex];
        if (term) totalCollected += (netTotal * term.percent) / 100;
      });
    }
  });

  const totalPending = totalPortfolio - totalCollected;
  const collectionRate = totalPortfolio > 0 ? ((totalCollected / totalPortfolio) * 100).toFixed(1) : '0.0';

  const elPortfolio = document.getElementById('analyticsTotalPortfolio');
  if (elPortfolio) elPortfolio.textContent = `₹ ${(totalPortfolio / 100000).toFixed(2)} Lakhs`;

  const elColl = document.getElementById('analyticsTotalCollected');
  if (elColl) elColl.textContent = `₹ ${(totalCollected / 100000).toFixed(2)} Lakhs`;

  const elPend = document.getElementById('analyticsTotalPending');
  if (elPend) elPend.textContent = `₹ ${(totalPending / 100000).toFixed(2)} Lakhs`;

  const elRate = document.getElementById('analyticsCollectionRate');
  if (elRate) elRate.textContent = `${collectionRate}%`;

  const elProg = document.getElementById('analyticsProgressBar');
  if (elProg) elProg.style.width = `${Math.min(collectionRate, 100)}%`;

  // Render Quote Selector
  const selector = document.getElementById('milestoneQuoteSelector');
  if (selector) {
    if (!db.quotations || db.quotations.length === 0) {
      selector.style.display = 'none';
    } else {
      selector.style.display = 'block';
      selector.innerHTML = db.quotations.map(q => `
        <option value="${q.id}" ${q.id === (selectedQuoteId || currentEditQuoteId) ? 'selected' : ''}>
          ${q.client} — ${q.id} (₹ ${formatINR(calculateQuoteNetTotal(q))})
        </option>
      `).join('');
    }
  }

  const quoteId = selectedQuoteId || (selector ? selector.value : currentEditQuoteId);
  const quote = db.quotations ? (db.quotations.find(q => q.id === quoteId) || db.quotations[0]) : null;
  if (!quote) {
    const container = document.getElementById('milestoneTrackerContent');
    if (container) {
      container.innerHTML = `
        <div style="text-align: center; padding: 3.5rem 1.5rem; background: var(--bg-surface); border-radius: var(--radius-md);">
          <div style="width: 54px; height: 54px; border-radius: 50%; background: var(--bg-surface-elevated); color: var(--accent-gold); display: flex; align-items: center; justify-content: center; font-size: 1.6rem; margin: 0 auto 1.25rem auto;">💰</div>
          <h3 style="font-family: var(--font-serif); font-size: 1.4rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.5rem;">No Active Projects or Milestones</h3>
          <p style="font-size: 0.85rem; color: var(--text-secondary); max-width: 460px; margin: 0 auto 1.5rem auto; line-height: 1.5;">Create and approve your first client quotation to start tracking stage payments, milestones, and project receivables.</p>
          <button class="btn btn-gold" onclick="openSmartQuoteModal()">+ GENERATE FIRST QUOTATION</button>
        </div>
      `;
    }
    return;
  }

  const container = document.getElementById('milestoneTrackerContent');
  if (!container) return;

  const netGrandTotal = calculateQuoteNetTotal(quote);
  if (!quote.paidMilestones) quote.paidMilestones = [0];

  let singleCollected = 0;
  quote.paidMilestones.forEach(idx => {
    const term = DEFAULT_PAYMENT_TERMS[idx];
    if (term) singleCollected += (netGrandTotal * term.percent) / 100;
  });

  const singlePending = netGrandTotal - singleCollected;

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
      <div>
        <h3 style="font-family: var(--font-serif); font-size: 1.4rem;">Project: ${quote.client} (${quote.id})</h3>
        <p style="font-size: 0.8rem; color: var(--text-secondary);">${quote.address} | Net Estimated: <strong>₹ ${formatINR(netGrandTotal)}</strong> ${quote.appliedCoupon ? `<span class="badge badge-gold">${quote.appliedCoupon}</span>` : ''}</p>
      </div>
      <div style="display: flex; gap: 1.5rem;">
        <div>
          <span style="font-size: 0.7rem; font-weight: 800; color: var(--accent-emerald);">COLLECTED (RECEIVED)</span>
          <div style="font-size: 1.25rem; font-weight: 700;">₹ ${formatINR(singleCollected)}</div>
        </div>
        <div>
          <span style="font-size: 0.7rem; font-weight: 800; color: #DC2626;">PENDING BALANCE</span>
          <div style="font-size: 1.25rem; font-weight: 700; color: #DC2626;">₹ ${formatINR(singlePending)}</div>
        </div>
      </div>
    </div>

    <div class="milestone-stepper">
      ${DEFAULT_PAYMENT_TERMS.map((term, idx) => {
        const isPaid = quote.paidMilestones.includes(idx);
        const stageAmt = (netGrandTotal * term.percent) / 100;
        return `
          <div class="milestone-step-card ${isPaid ? 'completed' : 'current'}">
            <div style="display: flex; justify-content: space-between;">
              <span class="milestone-percent-badge">${term.percent}%</span>
              <span class="badge ${isPaid ? 'badge-approved' : 'badge-pending'}">${isPaid ? 'PAID' : 'DUE'}</span>
            </div>
            <div class="milestone-title-text">${term.title}</div>
            <div class="milestone-amount-text">₹ ${formatINR(stageAmt)}</div>
            <button class="btn ${isPaid ? 'btn-outline' : 'btn-gold'} btn-xs" style="width: 100%; margin-top: 0.75rem;" onclick="toggleMilestonePayment('${quote.id}', ${idx})">
              ${isPaid ? 'Mark as Due' : '✓ Log Payment'}
            </button>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function toggleMilestonePayment(quoteId, milestoneIdx) {
  const quote = db.quotations.find(q => q.id === quoteId);
  if (!quote) return;
  if (!quote.paidMilestones) quote.paidMilestones = [];

  const isPaid = quote.paidMilestones.includes(milestoneIdx);
  if (isPaid) {
    quote.paidMilestones = quote.paidMilestones.filter(i => i !== milestoneIdx);
    showToast('Payment Status Changed', `Stage ${milestoneIdx + 1} marked as Due.`, 'info');
  } else {
    quote.paidMilestones.push(milestoneIdx);
    const term = DEFAULT_PAYMENT_TERMS[milestoneIdx];
    showToast('Payment Logged', `Stage ${milestoneIdx + 1} (${term.title}) marked as Paid!`, 'success');
  }

  saveDatabase();
  renderMilestoneTracker(quoteId);
  renderDashboard();
}

// ==========================================================================
// BHK TEMPLATES CRUD (ADD, EDIT, DELETE, USE)
// ==========================================================================
function renderTemplatesGrid() {
  const container = document.getElementById('templatesGridContainer');
  if (!container) return;

  const bhkTypes = [
    { type: '1BHK', title: '1 BHK Starter Residence' },
    { type: '2BHK', title: '2 BHK Minimalist Apartment' },
    { type: '3BHK', title: '3 BHK Luxury Residence' },
    { type: '4BHK', title: '4 BHK Royal Penthouse' },
    { type: 'Villa', title: 'Heritage Bungalow / Villa' }
  ];

  const tiers = [
    { key: 'economy', label: 'Economy / Standard', badge: 'badge-draft', desc: 'Laminate + MDF' },
    { key: 'premium', label: 'Premium Commercial', badge: 'badge-exec', desc: 'Marine Ply + Acrylic' },
    { key: 'luxury', label: 'Ultra Luxury Royal', badge: 'badge-gold', desc: 'PU Polish + Veneer + Fluted' }
  ];

  let html = '';
  bhkTypes.forEach(b => {
    tiers.forEach(t => {
      const pkgId = `${b.type}_${t.key}`;
      const savedPkg = (db.bhkPackages || []).find(p => p.id === pkgId);
      const pkg = savedPkg || getDefaultBHKPackageData(b.type, t.key);

      html += `
        <div class="dash-card" style="border-top: 3px solid ${t.key === 'luxury' ? 'var(--accent-gold)' : (t.key === 'premium' ? 'var(--primary)' : 'var(--border-color)')};">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
            <span class="badge ${t.badge}">${b.type} • ${t.label}</span>
            <button class="btn btn-outline btn-xs" onclick="openEditBHKPackageModal('${b.type}', '${t.key}')" title="Edit Template">✏️ Edit Package</button>
          </div>
          <h3 style="font-family: var(--font-serif); font-size: 1.2rem; margin: 0.5rem 0 0.35rem 0;">${pkg.title}</h3>
          <p style="font-size: 0.775rem; color: var(--text-secondary); margin-bottom: 0.75rem; min-height: 2.2rem; line-height: 1.4;">${pkg.desc}</p>
          <div style="font-weight: 800; color: var(--accent-gold); font-size: 0.95rem; margin-bottom: 0.75rem;">Est: ${pkg.baseVal}</div>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-gold btn-xs" style="flex: 1;" onclick="useCustomBHKTemplate('${b.type}', '${t.key}')">⚡ 1-Click Quote</button>
            <button class="btn btn-outline btn-xs" onclick="openEditBHKPackageModal('${b.type}', '${t.key}')">⚙️ Customize</button>
          </div>
        </div>
      `;
    });
  });

  container.innerHTML = html;
}

function useCustomBHKTemplate(bhkType, tierKey) {
  openSmartQuoteModal();
  const bhkSelect = document.getElementById('smartBHKType');
  const tierSelect = document.getElementById('smartBudgetTier');
  if (bhkSelect) bhkSelect.value = bhkType;
  if (tierSelect) tierSelect.value = tierKey;
  updateSmartQuotePreview();
}


function openAddTemplateModal() {
  document.getElementById('templateEditIndex').value = '-1';
  document.getElementById('templateModalTitle').textContent = 'ADD NEW BHK TEMPLATE';
  document.getElementById('tplTitle').value = '';
  document.getElementById('tplBadge').value = '';
  document.getElementById('tplBaseVal').value = '';
  document.getElementById('tplDesc').value = '';
  document.getElementById('templateModal').classList.add('active');
}

function openEditTemplateModal(idx) {
  const tpl = db.templates[idx];
  if (!tpl) return;

  document.getElementById('templateEditIndex').value = idx;
  document.getElementById('templateModalTitle').textContent = 'EDIT BHK TEMPLATE';
  document.getElementById('tplTitle').value = tpl.title;
  document.getElementById('tplBadge').value = tpl.badge;
  document.getElementById('tplBaseVal').value = tpl.baseVal;
  document.getElementById('tplDesc').value = tpl.desc;
  document.getElementById('templateModal').classList.add('active');
}

function closeTemplateModal() {
  document.getElementById('templateModal').classList.remove('active');
}

function saveTemplateForm(event) {
  event.preventDefault();
  const editIdx = parseInt(document.getElementById('templateEditIndex').value);
  const title = document.getElementById('tplTitle').value.trim();
  const badge = document.getElementById('tplBadge').value.trim();
  const baseVal = document.getElementById('tplBaseVal').value.trim();
  const desc = document.getElementById('tplDesc').value.trim();

  const newTpl = { title, badge, baseVal, desc };

  if (editIdx >= 0) {
    db.templates[editIdx] = newTpl;
    showToast('Template Updated', `BHK Template "${title}" saved successfully!`, 'success');
  } else {
    db.templates.push(newTpl);
    showToast('Template Created', `New BHK Template "${title}" added!`, 'success');
  }

  saveDatabase();
  closeTemplateModal();
  renderTemplatesGrid();
}

function deleteTemplate(idx) {
  const tpl = db.templates[idx];
  if (!tpl) return;

  showConfirm('Delete BHK Template', `Are you sure you want to delete "${tpl.title}"?`, () => {
    db.templates.splice(idx, 1);
    saveDatabase();
    renderTemplatesGrid();
    showToast('Template Deleted', 'BHK template removed.', 'info');
  }, '🗑️');
}

function useTemplate(templateIdx) {
  openSmartQuoteModal();
}

// ==========================================================================
// DECOR CATALOG CRUD (ADD, EDIT, DELETE)
// ==========================================================================
function renderDecorCatalog() {
  const tableBody = document.getElementById('decorTableBody');
  if (!tableBody) return;
  tableBody.innerHTML = '';

  db.decorCatalog.forEach((item, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${item.name}</strong></td>
      <td><span class="badge badge-draft">${item.category}</span></td>
      <td>${item.type}</td>
      <td><strong>₹ ${formatINR(item.rate)}</strong></td>
      <td>
        <button class="btn btn-outline btn-xs" onclick="openEditDecorModal(${idx})">✏️ Edit</button>
        <button class="btn btn-danger btn-xs" onclick="deleteDecorItem(${idx})">🗑️ Delete</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function openAddDecorModal() {
  document.getElementById('decorEditIndex').value = '-1';
  document.getElementById('decorModalTitle').textContent = 'ADD DECOR ITEM';
  document.getElementById('decorName').value = '';
  document.getElementById('decorCategory').value = 'Living Room';
  document.getElementById('decorType').value = 'Per Sq.Ft';
  document.getElementById('decorRate').value = '';
  document.getElementById('decorModal').classList.add('active');
}

function openEditDecorModal(idx) {
  const item = db.decorCatalog[idx];
  if (!item) return;

  document.getElementById('decorEditIndex').value = idx;
  document.getElementById('decorModalTitle').textContent = 'EDIT DECOR ITEM';
  document.getElementById('decorName').value = item.name;
  document.getElementById('decorCategory').value = item.category;
  document.getElementById('decorType').value = item.type;
  document.getElementById('decorRate').value = item.rate;
  document.getElementById('decorModal').classList.add('active');
}

function closeDecorModal() {
  document.getElementById('decorModal').classList.remove('active');
}

function saveDecorForm(event) {
  event.preventDefault();
  const editIdx = parseInt(document.getElementById('decorEditIndex').value);
  const name = document.getElementById('decorName').value.trim();
  const category = document.getElementById('decorCategory').value;
  const type = document.getElementById('decorType').value;
  const rate = Number(document.getElementById('decorRate').value) || 0;

  const newItem = { name, category, type, rate };

  if (editIdx >= 0) {
    db.decorCatalog[editIdx] = newItem;
    showToast('Decor Item Updated', `Updated "${name}" in catalog!`, 'success');
  } else {
    db.decorCatalog.unshift(newItem);
    showToast('Decor Item Added', `Added "${name}" to master catalog!`, 'success');
  }

  saveDatabase();
  closeDecorModal();
  renderDecorCatalog();
}

function deleteDecorItem(idx) {
  const item = db.decorCatalog[idx];
  if (!item) return;

  showConfirm('Delete Decor Item', `Are you sure you want to delete "${item.name}" from the catalog?`, () => {
    db.decorCatalog.splice(idx, 1);
    saveDatabase();
    renderDecorCatalog();
    showToast('Item Deleted', 'Decor item removed from catalog.', 'info');
  }, '🗑️');
}

// ==========================================================================
// OFFERS & DISCOUNTS CRUD (ADD, EDIT, DELETE)
// ==========================================================================
function renderOffers() {
  const container = document.getElementById('offersContainer');
  if (!container) return;

  container.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem;">
      ${db.offers.map((o, idx) => `
        <div class="dash-card">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <span class="badge badge-gold">PROMO: ${o.code}</span>
            <div style="display: flex; gap: 0.25rem;">
              <button class="btn btn-outline btn-xs" onclick="openEditOfferModal(${idx})" title="Edit Offer">✏️</button>
              <button class="btn btn-danger btn-xs" onclick="deleteOffer(${idx})" title="Delete Offer">🗑️</button>
            </div>
          </div>
          <h3 style="font-family: var(--font-serif); font-size: 1.25rem; margin: 0.5rem 0 0.25rem 0;">${o.title}</h3>
          <div style="font-size: 0.85rem; font-weight: 700; color: var(--accent-emerald); margin-bottom: 0.5rem;">
            ${o.type === 'percent' ? `${o.value}% Discount` : `Flat ₹ ${formatINR(o.value)} Off`}
          </div>
          <p style="font-size: 0.8rem; color: var(--text-secondary);">${o.desc}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function openAddOfferModal() {
  document.getElementById('offerEditIndex').value = '-1';
  document.getElementById('offerModalTitle').textContent = 'ADD PROMO OFFER';
  document.getElementById('offerCode').value = '';
  document.getElementById('offerTitle').value = '';
  document.getElementById('offerDiscountType').value = 'percent';
  document.getElementById('offerValue').value = '';
  document.getElementById('offerDesc').value = '';
  document.getElementById('offerModal').classList.add('active');
}

function openEditOfferModal(idx) {
  const offer = db.offers[idx];
  if (!offer) return;

  document.getElementById('offerEditIndex').value = idx;
  document.getElementById('offerModalTitle').textContent = 'EDIT PROMO OFFER';
  document.getElementById('offerCode').value = offer.code;
  document.getElementById('offerTitle').value = offer.title;
  document.getElementById('offerDiscountType').value = offer.type || 'percent';
  document.getElementById('offerValue').value = offer.value;
  document.getElementById('offerDesc').value = offer.desc;
  document.getElementById('offerModal').classList.add('active');
}

function closeOfferModal() {
  document.getElementById('offerModal').classList.remove('active');
}

function saveOfferForm(event) {
  event.preventDefault();
  const editIdx = parseInt(document.getElementById('offerEditIndex').value);
  const code = document.getElementById('offerCode').value.trim().toUpperCase();
  const title = document.getElementById('offerTitle').value.trim();
  const type = document.getElementById('offerDiscountType').value;
  const value = Number(document.getElementById('offerValue').value) || 0;
  const desc = document.getElementById('offerDesc').value.trim();

  const newOffer = { code, title, type, value, desc };

  if (editIdx >= 0) {
    db.offers[editIdx] = newOffer;
    showToast('Offer Updated', `Offer ${code} updated!`, 'success');
  } else {
    db.offers.push(newOffer);
    showToast('Offer Created', `Promo coupon ${code} added!`, 'success');
  }

  saveDatabase();
  closeOfferModal();
  renderOffers();
}

function deleteOffer(idx) {
  const offer = db.offers[idx];
  if (!offer) return;

  showConfirm('Delete Promo Offer', `Are you sure you want to delete coupon "${offer.code}"?`, () => {
    db.offers.splice(idx, 1);
    saveDatabase();
    renderOffers();
    showToast('Offer Deleted', 'Promo coupon removed.', 'info');
  }, '🗑️');
}

// MATERIALS MATRIX
// ==========================================================================
// FINISH MATERIALS CRUD (ADD, EDIT, DELETE)
// ==========================================================================
function renderMaterialsMatrix() {
  const container = document.getElementById('finishMaterialsContainer');
  if (!container) return;

  if (!db.finishMaterials || db.finishMaterials.length === 0) {
    container.innerHTML = '<div class="dash-card" style="text-align: center; color: var(--text-muted); padding: 2rem;">No finish material specifications found. Click "+ ADD FINISH MATERIAL" above to create one!</div>';
    return;
  }

  container.innerHTML = `
    <div class="dash-card">
      <div class="table-wrapper">
        <table class="app-data-table">
          <thead>
            <tr>
              <th style="width: 220px;">CATEGORY / TRADE</th>
              <th>APPROVED BRANDS & ARCHITECTURAL SPECIFICATIONS</th>
              <th style="width: 140px;">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            ${db.finishMaterials.map((m, idx) => `
              <tr>
                <td><strong>${m.category}</strong></td>
                <td>${m.specs}</td>
                <td>
                  <button class="btn btn-outline btn-xs" onclick="openEditMaterialModal(${idx})">✏️ Edit</button>
                  <button class="btn btn-danger btn-xs" onclick="deleteMaterial(${idx})">🗑️ Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openAddMaterialModal() {
  document.getElementById('materialEditIndex').value = '-1';
  document.getElementById('materialModalTitle').textContent = 'ADD FINISH MATERIAL SPECIFICATION';
  document.getElementById('matCategory').value = '';
  document.getElementById('matSpecs').value = '';
  document.getElementById('materialModal').classList.add('active');
}

function openEditMaterialModal(idx) {
  const m = db.finishMaterials[idx];
  if (!m) return;

  document.getElementById('materialEditIndex').value = idx;
  document.getElementById('materialModalTitle').textContent = 'EDIT FINISH MATERIAL SPECIFICATION';
  document.getElementById('matCategory').value = m.category;
  document.getElementById('matSpecs').value = m.specs;
  document.getElementById('materialModal').classList.add('active');
}

function closeMaterialModal() {
  document.getElementById('materialModal').classList.remove('active');
}

function saveMaterialForm(event) {
  event.preventDefault();
  const editIdx = parseInt(document.getElementById('materialEditIndex').value);
  const category = document.getElementById('matCategory').value.trim();
  const specs = document.getElementById('matSpecs').value.trim();

  if (!category || category.length < 2) return markFieldInvalid('matCategory', 'Please enter material category.');
  if (!specs || specs.length < 5) return markFieldInvalid('matSpecs', 'Please specify approved brands & technical specs.');

  if (!db.finishMaterials) db.finishMaterials = [];

  const newMat = { category, specs };

  if (editIdx >= 0) {
    db.finishMaterials[editIdx] = newMat;
    showToast('Material Updated', `Updated "${category}" specification!`, 'success');
  } else {
    db.finishMaterials.push(newMat);
    showToast('Material Added', `Added "${category}" to materials matrix!`, 'success');
  }

  saveDatabase();
  closeMaterialModal();
  renderMaterialsMatrix();
}

function deleteMaterial(idx) {
  const m = db.finishMaterials[idx];
  if (!m) return;

  showConfirm('Delete Material Specification', `Are you sure you want to delete "${m.category}"?`, () => {
    db.finishMaterials.splice(idx, 1);
    saveDatabase();
    renderMaterialsMatrix();
    showToast('Material Removed', 'Material specification deleted.', 'info');
  }, '🗑️');
}

// STUDIO PROFILE
function loadStudioProfileForm() {
  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  const user = db.currentUser || {};
  const isTrial = isUserTrial(user);
  const quotesCount = (db.quotations && db.quotations.length) || 0;
  const trialExpired = isTrial && (user && (user.trialExpired || quotesCount >= 1 || (user.quotesCreated && user.quotesCreated >= 1)));

  const planBadgeEl = document.getElementById('profilePlanBadge');
  const planTitleEl = document.getElementById('profilePlanTitle');
  const planDescEl = document.getElementById('profilePlanDesc');

  if (planBadgeEl && planTitleEl && planDescEl) {
    if (isTrial) {
      if (trialExpired) {
        planBadgeEl.className = 'badge badge-danger';
        planBadgeEl.textContent = '⚠️ TRIAL EXPIRED';
        planTitleEl.textContent = '⚠️ Free Trial Expired (1/1 Quote Limit Used)';
        planTitleEl.style.color = '#EF4444';
        planDescEl.textContent = 'Your 1-quote complimentary trial is completed. Upgrade to a paid plan for unlimited access.';
      } else {
        planBadgeEl.className = 'badge badge-gold';
        planBadgeEl.textContent = '🎁 FREE TRIAL PASS';
        planTitleEl.textContent = '🎁 Free Trial Plan (1 Quote Included)';
        planTitleEl.style.color = '#D97706';
        planDescEl.textContent = 'Trial Account Active (1 complimentary quote estimate remaining).';
      }
    } else {
      const planInfo = getPlanDetails(user.plan || 'diamond');
      planBadgeEl.className = 'badge badge-approved';
      planBadgeEl.textContent = planInfo.badge;
      planTitleEl.textContent = planInfo.name;
      planTitleEl.style.color = planInfo.color;
      planDescEl.textContent = `Active licensed studio • Transaction Ref: ${(user && user.paymentId) || 'pay_verified'}`;
    }
  }

  document.getElementById('profileStudioName').value = profile.name || '';
  document.getElementById('profileStudioTagline').value = profile.tagline || '';
  document.getElementById('profileStudioPhone').value = profile.phone || '';
  document.getElementById('profileStudioEmail').value = profile.email || '';
  document.getElementById('profileStudioAddress').value = profile.address || '';
  document.getElementById('profileStudioGST').value = profile.gst || '';
  document.getElementById('profileStudioCurrency').value = profile.currency || '₹';
  document.getElementById('profileStudioLogo').value = profile.logo || '';

  // Signature Preview
  const sigImg = document.getElementById('profileSignatureImg');
  const emptyText = document.getElementById('profileSignatureEmptyText');
  const removeBtn = document.getElementById('removeSigBtn');

  if (profile.signature) {
    if (sigImg) {
      sigImg.src = profile.signature;
      sigImg.style.display = 'block';
    }
    if (emptyText) emptyText.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'inline-flex';
  } else {
    if (sigImg) sigImg.style.display = 'none';
    if (emptyText) emptyText.style.display = 'block';
    if (removeBtn) removeBtn.style.display = 'none';
  }
}

function saveStudioProfile(event) {
  event.preventDefault();
  db.studioProfile = {
    name: document.getElementById('profileStudioName').value.trim(),
    tagline: document.getElementById('profileStudioTagline').value.trim(),
    phone: document.getElementById('profileStudioPhone').value.trim(),
    email: document.getElementById('profileStudioEmail').value.trim(),
    address: document.getElementById('profileStudioAddress').value.trim(),
    gst: document.getElementById('profileStudioGST').value.trim(),
    currency: document.getElementById('profileStudioCurrency').value.trim(),
    logo: document.getElementById('profileStudioLogo').value.trim()
  };
  saveDatabase();
  showToast('Profile Saved', 'Studio details and branding saved successfully!', 'success');
}

function selectSaaSPlan(planName) {
  db.activePlan = planName;
  saveDatabase();
  showToast('Plan Subscribed', `Subscribed to Interior Automate ${planName} Plan!`, 'success');
}

// ==========================================================================
// OFFICIAL QUOTATION MODAL (WITH APPLIED COUPON CALCULATION)
// ==========================================================================






// ==========================================================================
// AUTOMATE AI ASSISTANT DEEP LOGIC
// ==========================================================================
function toggleAIDrawer() {
  const drawer = document.getElementById('aiAssistantDrawer');
  if (drawer) drawer.classList.toggle('active');
}

function sendPromptFromChip(promptText) {
  document.getElementById('aiMessageInput').value = promptText;
  const fakeEvent = { preventDefault: () => {} };
  sendAIMessage(fakeEvent);
}

function sendAIMessage(event) {
  event.preventDefault();
  const input = document.getElementById('aiMessageInput');
  const msg = input.value.trim();
  if (!msg) return;

  const chatBody = document.getElementById('aiChatBody');

  const userMsg = document.createElement('div');
  userMsg.className = 'chat-msg user';
  userMsg.textContent = msg;
  chatBody.appendChild(userMsg);

  input.value = '';
  chatBody.scrollTop = chatBody.scrollHeight;

  setTimeout(() => {
    const botMsg = document.createElement('div');
    botMsg.className = 'chat-msg bot';

    const lower = msg.toLowerCase();

    if (lower.includes('kitchen') || lower.includes('modular')) {
      botMsg.innerHTML = `
        <strong>📐 Modular Kitchen Cost Calculation:</strong><br>
        • Under-Counter Storage (10 RFT Acrylic): <strong>₹ 32,000</strong><br>
        • Overhead Wall Cabinets (10 RFT): <strong>₹ 16,000</strong><br>
        • Full Height Loft: <strong>₹ 12,500</strong><br>
        • Hafele Soft-Close Tandem Drawers (4 Sets): <strong>₹ 18,000</strong><br>
        • Kalinga Quartz / Granite Stone Counter: <strong>₹ 24,000</strong><br>
        <strong>Total Kitchen Estimate:</strong> <span style="color: var(--accent-gold-light); font-weight: 700;">₹ 1,02,500</span>.
      `;
    } else if (lower.includes('2bhk') && (lower.includes('create') || lower.includes('generate') || lower.includes('quote'))) {
      const newQuoteId = `GV-2026-0${Math.floor(100 + Math.random() * 900)}`;
      const newQuote = {
        id: newQuoteId,
        client: 'KIRAN SHAH',
        phone: '+91 98980 11223',
        address: 'Satellite, Ahmedabad',
        date: new Date().toISOString().split('T')[0],
        revision: 'R0',
        status: 'Draft',
        appliedCoupon: '',
        paidMilestones: [0],
        sections: [
          {
            code: '1.00',
            name: 'LIVING & KITCHEN',
            items: [
              { sr: '1.01', name: 'TV Unit with Fluted Panelling', size: "7' x 6'", material: 'Laminate', amount: 38000 },
              { sr: '1.02', name: 'Acrylic Modular Kitchen', size: '10 RFT', material: 'Marine Ply', amount: 55000 }
            ]
          },
          {
            code: '2.00',
            name: 'BEDROOMS & CEILING',
            items: [
              { sr: '2.01', name: 'Master Hydraulic Bed', size: "6' x 6.5'", material: 'Laminate', amount: 52000 },
              { sr: '2.02', name: 'Sliding Wardrobe with Loft', size: "7' x 9'", material: 'Laminate', amount: 88000 },
              { sr: '2.03', name: 'Saint-Gobain False Ceiling', size: '600 Sq.Ft', material: 'Gypsum', amount: 84000 }
            ]
          }
        ]
      };
      db.quotations.unshift(newQuote);
      saveDatabase();
      renderQuotationsList();
      renderDashboard();
      botMsg.innerHTML = `
        🎉 <strong>AI Generated 2BHK Quotation:</strong><br>
        • Quote ID: <strong>${newQuoteId}</strong><br>
        • Client: <strong>KIRAN SHAH</strong><br>
        • Total Value: <strong>₹ 3.17 Lakhs</strong><br>
        <button class="btn btn-gold btn-xs" style="margin-top: 0.5rem;" onclick="editQuotation('${newQuoteId}')">Open in Editor</button>
      `;
      showToast('AI Generated Quote', `Quotation ${newQuoteId} created!`, 'success');
    } else if (lower.includes('3bhk') || lower.includes('quote')) {
      botMsg.innerHTML = `
        <strong>⚡ 3BHK Luxury Proposal for Client GRENCY PATEL:</strong><br>
        • Scope: Foyer, Living, Modular Kitchen, 3 Bedrooms, Gypsum Ceilings & Asian Paints Royale.<br>
        • Grand Total: <strong>₹ 17.68 Lakhs</strong>.<br>
        • Click <em>"1-CLICK SMART QUOTE"</em> in top bar to auto-generate a fresh variation!
      `;
    } else if (lower.includes('payment') || lower.includes('milestone')) {
      botMsg.innerHTML = `
        <strong>💰 Standard Studio Payment Milestones:</strong><br>
        1. <strong>15%</strong> Booking & Site Initiation<br>
        2. <strong>17%</strong> 3D Design Approval & Selection<br>
        3. <strong>18%</strong> POP / False Ceiling & Electrical<br>
        4. <strong>30%</strong> Carpentry & Structure Framing<br>
        5. <strong>15%</strong> Painting & Final Polishing<br>
        6. <strong>5%</strong> Handover & Final Possession.
      `;
    } else if (lower.includes('gujarati') || lower.includes('whatsapp')) {
      botMsg.innerHTML = `
        <strong>💬 WhatsApp Follow-up (Gujarati):</strong><br>
        <em>"Kem cho GRENCY PATEL ji! Tamara 3BHK flat nu Interior Quotation ready che. Tamne estimate PDF ane 3D design schedule mokaliye chiye. Please let us know when we can discuss."</em><br>
        <button class="btn btn-outline btn-xs" style="color:white; margin-top:0.4rem;" onclick="navigator.clipboard.writeText('Kem cho GRENCY PATEL ji! Tamara 3BHK flat nu Interior Quotation ready che. Tamne estimate PDF ane 3D design schedule mokaliye chiye. Please let us know when we can discuss.'); showToast('Copied', 'Gujarati pitch copied to clipboard', 'info');">📋 Copy Pitch</button>
      `;
    } else if (lower.includes('english') || lower.includes('pitch')) {
      botMsg.innerHTML = `
        <strong>💬 Professional Client Proposal Pitch (English):</strong><br>
        <em>"Dear Client, Thank you for trusting ${db.studioProfile.name}. We have curated a comprehensive room-by-room architectural interior quotation tailored to your aesthetic preferences and budget. Looking forward to initiating your dream home transformation."</em>
      `;
    } else {
      botMsg.innerHTML = `
        I can help you adjust item pricing, calculate Sq.Ft costs, or draft client proposals for <strong>${db.studioProfile.name}</strong>. Try asking: <em>"Estimate Modular Kitchen"</em> or <em>"Create 2BHK Minimalist Quote"</em>.
      `;
    }

    chatBody.appendChild(botMsg);
    chatBody.scrollTop = chatBody.scrollHeight;
  }, 400);
}

// ==========================================================================
// ENTERPRISE BACKUP, RESTORE & CLOUD SYNC CONTROLLER
// ==========================================================================
function openBackupModal() {
  const statusEl = document.getElementById('backupStatusText');
  const quoteCount = (db.quotations || []).length;
  const leadCount = (db.leads || []).length;
  const studioName = (db.currentUser && db.currentUser.studio) || (db.studioProfile && db.studioProfile.name) || 'Studio';

  if (statusEl) {
    statusEl.innerHTML = `<strong>Studio:</strong> ${escapeHTML(studioName)} | <strong>Active Records:</strong> ${quoteCount} Proposals, ${leadCount} CRM Leads`;
  }

  const cloudStatusText = document.getElementById('cloudBackupSyncStatusText');
  if (cloudStatusText) {
    cloudStatusText.innerHTML = `🟢 <strong>Cloud Sync Status:</strong> Active & Connected (Auto-synchronized on every change)`;
  }

  const modal = document.getElementById('backupDataModal');
  if (modal) modal.classList.add('active');
}

function closeBackupModal() {
  const modal = document.getElementById('backupDataModal');
  if (modal) modal.classList.remove('active');
}

function exportJSONBackup() {
  try {
    const userEmail = (db.currentUser && db.currentUser.email) ? db.currentUser.email.toLowerCase() : 'studio';
    const studioName = (db.currentUser && db.currentUser.studio) || (db.studioProfile && db.studioProfile.name) || 'InteriorStudio';
    const cleanStudioName = studioName.replace(/[^a-zA-Z0-9_-]/g, '_');
    const todayStr = new Date().toISOString().split('T')[0];
    const filename = `InteriorAutomate_${cleanStudioName}_Backup_${todayStr}.json`;

    // Construct isolated, pristine studio export payload
    const exportPayload = {
      backupVersion: '2.0-cloud-vault',
      backupType: 'studio-isolated',
      exportTimestamp: new Date().toISOString(),
      studioInfo: {
        studioName: studioName,
        email: userEmail,
        owner: (db.currentUser && db.currentUser.name) || (db.studioProfile && db.studioProfile.owner) || '',
        phone: (db.currentUser && db.currentUser.phone) || (db.studioProfile && db.studioProfile.phone) || ''
      },
      studioProfile: db.studioProfile || DEFAULT_DB.studioProfile,
      leads: db.leads || [],
      quotations: db.quotations || [],
      bhkPackages: db.bhkPackages || [],
      decorCatalog: db.decorCatalog || [],
      materialsMatrix: db.materialsMatrix || [],
      offers: db.offers || DEFAULT_DB.offers,
      summary: {
        totalQuotes: (db.quotations || []).length,
        totalLeads: (db.leads || []).length
      }
    };

    // If Super Admin, also include system-level datastores
    if (db.currentUser && db.currentUser.role === 'admin') {
      exportPayload.backupType = 'full-system-master';
      exportPayload.studioDatastores = db.studioDatastores || {};
      exportPayload.approvedUsers = (db.approvedUsers || []).map(u => {
        const copy = Object.assign({}, u);
        delete copy.password;
        return copy;
      });
    }

    const dataBlob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json;charset=utf-8' });
    const downloadUrl = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);

    showToast('Backup Exported 🎉', `Saved complete studio backup as ${filename}`, 'success');
  } catch (err) {
    showToast('Export Failed', 'Could not export backup: ' + err.message, 'error');
  }
}

function triggerJSONImport() {
  const input = document.getElementById('backupFileInput') || document.getElementById('jsonFileInput');
  if (input) {
    input.value = '';
    input.click();
  }
}

function importJSONBackup(event) {
  importJSONFile(event);
}

function importJSONFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported || typeof imported !== 'object') {
        throw new Error('Invalid JSON format');
      }

      const userKey = (db.currentUser && db.currentUser.email) ? db.currentUser.email.toLowerCase() : 'demo';

      // 1. Check if it's a v2 Studio Backup or legacy/full DB
      if (Array.isArray(imported.quotations) || Array.isArray(imported.leads) || imported.studioProfile) {
        // Studio Isolated Restore
        if (Array.isArray(imported.leads)) db.leads = imported.leads;
        if (Array.isArray(imported.quotations)) db.quotations = imported.quotations;
        if (imported.studioProfile && typeof imported.studioProfile === 'object') {
          db.studioProfile = Object.assign({}, db.studioProfile || {}, imported.studioProfile);
        }
        if (Array.isArray(imported.bhkPackages)) db.bhkPackages = imported.bhkPackages;
        if (Array.isArray(imported.decorCatalog)) db.decorCatalog = imported.decorCatalog;
        if (Array.isArray(imported.materialsMatrix)) db.materialsMatrix = imported.materialsMatrix;
        if (Array.isArray(imported.offers)) db.offers = imported.offers;

        // Ensure datastore sync
        if (!db.studioDatastores) db.studioDatastores = {};
        db.studioDatastores[userKey] = {
          leads: db.leads,
          quotations: db.quotations,
          studioProfile: db.studioProfile,
          bhkPackages: db.bhkPackages,
          decorCatalog: db.decorCatalog,
          materialsMatrix: db.materialsMatrix
        };
      } else if (imported.studioDatastores && typeof imported.studioDatastores === 'object') {
        // Full System Master Restore
        db.studioDatastores = Object.assign({}, db.studioDatastores || {}, imported.studioDatastores);
        if (db.studioDatastores[userKey]) {
          const s = db.studioDatastores[userKey];
          db.leads = s.leads || [];
          db.quotations = s.quotations || [];
          db.studioProfile = s.studioProfile || db.studioProfile;
          if (s.bhkPackages) db.bhkPackages = s.bhkPackages;
          if (s.decorCatalog) db.decorCatalog = s.decorCatalog;
          if (s.materialsMatrix) db.materialsMatrix = s.materialsMatrix;
        }
      } else {
        throw new Error('Unrecognized backup data structure');
      }

      // Save database and push cloud sync
      saveDatabase();
      closeBackupModal();

      // Refresh all views
      renderDashboard();
      renderLeadsCRM();
      renderQuotationsList();
      renderMilestoneTracker();
      renderTemplatesGrid();
      renderDecorCatalog();
      renderMaterialsMatrix();
      renderOffers();
      loadStudioProfileForm();
      updateHeaderAndSidebar();
      updateWorkspaceSubscriptionView();

      const qCount = (db.quotations || []).length;
      const lCount = (db.leads || []).length;
      showToast('Database Restored 🎉', `Successfully restored ${qCount} Proposals and ${lCount} CRM Leads!`, 'success');
    } catch (err) {
      showToast('Import Error', 'Failed to restore backup: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

// INSTANT CLOUD SYNC & BACKUP
async function triggerInstantCloudBackup() {
  const btn = document.getElementById('btnInstantCloudSync');
  const originalText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.innerHTML = '⏳ Syncing Cloud Vault...';
    btn.disabled = true;
  }

  try {
    saveDatabase();
    await pushCloudSync();

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const cloudStatusText = document.getElementById('cloudBackupSyncStatusText');
    if (cloudStatusText) {
      cloudStatusText.innerHTML = `🟢 <strong>Cloud Backup Synced:</strong> Today at ${timeStr} (100% Encrypted & Safe)`;
    }

    showToast('Cloud Backup Complete ☁️', 'All quotations, leads, and studio settings backed up to cloud!', 'success');
  } catch (e) {
    showToast('Sync Warning', 'Local backup saved. Cloud sync will retry automatically.', 'info');
  } finally {
    if (btn) {
      btn.innerHTML = originalText || '☁️ Sync to Cloud Now';
      btn.disabled = false;
    }
  }
}

// CSV SPREADSHEET EXPORTERS
function exportLeadsCSV() {
  if (!db.leads || db.leads.length === 0) {
    showToast('No Data', 'No leads available to export.', 'info');
    return;
  }
  const headers = ['Lead ID', 'Client Name', 'Phone', 'Email', 'Site Address', 'Requirement / Scope', 'Stage', 'Date'];
  const rows = db.leads.map(l => [
    `"${l.id || ''}"`,
    `"${(l.name || '').replace(/"/g, '""')}"`,
    `"${l.phone || ''}"`,
    `"${l.email || ''}"`,
    `"${(l.address || '').replace(/"/g, '""')}"`,
    `"${(l.scope || '').replace(/"/g, '""')}"`,
    `"${l.stage || 'inquiry'}"`,
    `"${l.date || ''}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadCSVFile(csvContent, `InteriorAutomate_Leads_CRM_${new Date().toISOString().split('T')[0]}.csv`);
  showToast('Leads Exported 📊', 'CRM leads exported as CSV spreadsheet.', 'success');
}

function exportQuotationsCSV() {
  if (!db.quotations || db.quotations.length === 0) {
    showToast('No Data', 'No quotations available to export.', 'info');
    return;
  }
  const headers = ['Quotation ID', 'Client Name', 'Phone', 'Date', 'Revision', 'Status', '18% GST Status', 'Applied Coupon', 'Basic Subtotal (INR)', 'Net Payable Total (INR)'];
  const rows = db.quotations.map(q => {
    const rawSubtotal = calculateQuoteGrandTotal(q);
    const netTotal = calculateQuoteNetTotal(q);
    const isGST = Boolean(q.includeGST === true || q.includeGST === 'true');
    return [
      `"${q.id || ''}"`,
      `"${(q.client || '').replace(/"/g, '""')}"`,
      `"${q.phone || ''}"`,
      `"${q.date || ''}"`,
      `"${q.revision || 'R0'}"`,
      `"${q.status || 'Draft'}"`,
      `"${isGST ? '18% GST Included' : '0% Exempted'}"`,
      `"${q.appliedCoupon || 'None'}"`,
      `"${rawSubtotal}"`,
      `"${netTotal}"`
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadCSVFile(csvContent, `InteriorAutomate_Quotations_Summary_${new Date().toISOString().split('T')[0]}.csv`);
  showToast('Quotations Exported 📑', 'Quotation financial summaries exported as CSV spreadsheet.', 'success');
}

function downloadCSVFile(content, filename) {
  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function resetToSampleData() {
  showConfirm('Reset Studio Database', 'Are you sure you want to reset all data back to factory demo state? All customized records will be replaced.', () => {
    db = JSON.parse(JSON.stringify(DEFAULT_DB));
    saveDatabase();
    closeBackupModal();
    renderDashboard();
    renderLeadsCRM();
    renderQuotationsList();
    renderTemplatesGrid();
    renderDecorCatalog();
    renderOffers();
    showToast('Database Reset', 'Reset all records to factory sample dataset.', 'info');
  }, '🔄');
}

// CALCULATION HELPERS
function calculateQuoteGrandTotal(quote) {
  let total = 0;
  if (!quote || !quote.sections) return total;
  quote.sections.forEach(sec => {
    sec.items.forEach(it => {
      total += Number(it.amount) || 0;
    });
  });
  return total;
}

function calculateQuoteNetTotal(quote) {
  if (!quote) return 0;
  const subtotal = calculateQuoteGrandTotal(quote);
  let discount = 0;
  if (quote.appliedCoupon) {
    const offer = db.offers.find(o => o.code === quote.appliedCoupon);
    if (offer) {
      discount = offer.type === 'percent'
        ? Math.round((subtotal * offer.value) / 100)
        : offer.value;
    }
  }

  const taxable = Math.max(0, subtotal - discount);
  const isGstOn = Boolean(quote.includeGST === true || quote.includeGST === 'true');
  const tax = isGstOn ? Math.round(taxable * 0.18) : 0;
  return taxable + tax;
}

function formatINR(num) {
  return Number(num || 0).toLocaleString('en-IN');
}


// ==========================================================================
// DIGITAL SIGNATURE ENGINE (DRAW / UPLOAD / PDF INTEGRATION)
// ==========================================================================
let sigCanvas = null;
let sigCtx = null;
let isDrawing = false;
let uploadedSigDataUrl = null;

function initSignatureCanvas() {
  sigCanvas = document.getElementById('signatureCanvas');
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext('2d');
  sigCtx.lineWidth = 2.5;
  sigCtx.lineCap = 'round';
  sigCtx.lineJoin = 'round';
  sigCtx.strokeStyle = '#1A1D20';

  // Mouse events
  sigCanvas.onmousedown = (e) => {
    isDrawing = true;
    const rect = sigCanvas.getBoundingClientRect();
    sigCtx.beginPath();
    sigCtx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  sigCanvas.onmousemove = (e) => {
    if (!isDrawing) return;
    const rect = sigCanvas.getBoundingClientRect();
    sigCtx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    sigCtx.stroke();
  };

  sigCanvas.onmouseup = () => { isDrawing = false; };
  sigCanvas.onmouseleave = () => { isDrawing = false; };

  // Touch events for mobile/tablet
  sigCanvas.ontouchstart = (e) => {
    e.preventDefault();
    isDrawing = true;
    const rect = sigCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    sigCtx.beginPath();
    sigCtx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
  };

  sigCanvas.ontouchmove = (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const rect = sigCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    sigCtx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    sigCtx.stroke();
  };

  sigCanvas.ontouchend = () => { isDrawing = false; };
}

function openSignatureModal() {
  document.getElementById('signatureModal').classList.add('active');
  switchSignatureTab('draw');
  setTimeout(() => {
    initSignatureCanvas();
    clearSignatureCanvas();
  }, 100);
}

function closeSignatureModal() {
  document.getElementById('signatureModal').classList.remove('active');
}

function switchSignatureTab(tab) {
  const drawTab = document.getElementById('sigTabDraw');
  const uploadTab = document.getElementById('sigTabUpload');
  const tabDrawBtn = document.getElementById('tabDrawBtn');
  const tabUploadBtn = document.getElementById('tabUploadBtn');

  if (tab === 'draw') {
    drawTab.style.display = 'block';
    uploadTab.style.display = 'none';
    tabDrawBtn.classList.add('active');
    tabUploadBtn.classList.remove('active');
    setTimeout(initSignatureCanvas, 50);
  } else {
    drawTab.style.display = 'none';
    uploadTab.style.display = 'block';
    tabDrawBtn.classList.remove('active');
    tabUploadBtn.classList.add('active');
  }
}

function clearSignatureCanvas() {
  if (sigCanvas && sigCtx) {
    sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
  }
}

function saveSignatureFromCanvas() {
  if (!sigCanvas) return;
  const dataUrl = sigCanvas.toDataURL('image/png');
  
  if (!db.studioProfile) db.studioProfile = {};
  db.studioProfile.signature = dataUrl;
  saveDatabase();

  closeSignatureModal();
  loadStudioProfileForm();
  showToast('Signature Saved', 'Author signature saved and applied to all PDF quotations!', 'success');
}

function handleSignatureFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedSigDataUrl = e.target.result;
    document.getElementById('uploadPreviewImg').src = uploadedSigDataUrl;
    document.getElementById('uploadPreviewWrap').style.display = 'block';
    document.getElementById('saveUploadSigBtn').style.display = 'inline-flex';
  };
  reader.readAsDataURL(file);
}

function saveSignatureFromUpload() {
  if (!uploadedSigDataUrl) return;

  if (!db.studioProfile) db.studioProfile = {};
  db.studioProfile.signature = uploadedSigDataUrl;
  saveDatabase();

  closeSignatureModal();
  loadStudioProfileForm();
  showToast('Signature Uploaded', 'Author signature image saved and applied to all PDF quotations!', 'success');
}

function removeSignature() {
  showConfirm('Remove Signature', 'Are you sure you want to remove your digital signature?', () => {
    if (db.studioProfile) {
      delete db.studioProfile.signature;
      saveDatabase();
      loadStudioProfileForm();
      showToast('Signature Removed', 'Digital signature removed.', 'info');
    }
  }, '❌');
}


// ==========================================================================
// DARK & LIGHT MODE THEME ENGINE
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('INTERIOR_THEME') || 'light';
  applyTheme(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || localStorage.getItem('INTERIOR_THEME') || 'light';
  const newTheme = current === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
  showToast('Theme Switched', `${newTheme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'} Enabled`, 'info');
}

function applyTheme(theme) {
  const targetTheme = (theme === 'dark') ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', targetTheme);
  if (document.body) {
    document.body.setAttribute('data-theme', targetTheme);
  }
  localStorage.setItem('INTERIOR_THEME', targetTheme);
  updateThemeButtonIcons(targetTheme);
}

function updateThemeButtonIcons(theme) {
  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.innerHTML = (theme === 'dark') ? '☀️' : '🌙';
  });
}

// ==========================================================================
// SMART WHATSAPP CRM DISPATCH ENGINE
// ==========================================================================
let activeWAData = {
  clientName: 'GRENCY PATEL',
  phone: '',
  scope: '3BHK Luxury Interior Work',
  address: '',
  quoteId: 'GV-2026-089',
  amount: '17.68 Lakhs'
};

function openWhatsAppModal(leadIdOrPhone, customName, quoteId) {
  let lead = null;
  let quote = null;

  if (typeof leadIdOrPhone === 'string' && leadIdOrPhone.startsWith('LEAD-')) {
    lead = db.leads.find(l => l.id === leadIdOrPhone);
  } else if (typeof leadIdOrPhone === 'string') {
    lead = db.leads.find(l => l.phone.replace(/[^0-9]/g, '') === leadIdOrPhone.replace(/[^0-9]/g, ''));
  }

  if (lead) {
    if (lead.quotationIds && lead.quotationIds.length > 0) {
      quote = db.quotations.find(q => q.id === lead.quotationIds[0]);
    }
    activeWAData = {
      clientName: lead.name,
      phone: lead.phone,
      scope: lead.scope || 'Turnkey Interior Work',
      address: lead.address || 'Ahmedabad',
      quoteId: quote ? quote.id : 'GV-2026-089',
      amount: quote ? `₹ ${formatINR(calculateQuoteNetTotal(quote))}` : '₹ 17.68 Lakhs'
    };
  } else {
    activeWAData = {
      clientName: customName || 'Valued Client',
      phone: leadIdOrPhone || '+91 98765 43210',
      scope: '3BHK Luxury Interior Work',
      address: 'Ahmedabad',
      quoteId: quoteId || 'GV-2026-089',
      amount: '₹ 17.68 Lakhs'
    };
  }

  document.getElementById('waClientName').textContent = activeWAData.clientName;
  document.getElementById('waClientScope').textContent = `${activeWAData.scope} — ${activeWAData.address}`;
  document.getElementById('waClientPhone').textContent = activeWAData.phone;

  document.getElementById('whatsappModal').classList.add('active');

  // Reset tab to first
  const firstPill = document.querySelector('.wa-tab-pill');
  selectWhatsAppTemplate('quote_pitch', firstPill);
}

function closeWhatsAppModal() {
  document.getElementById('whatsappModal').classList.remove('active');
}

function selectWhatsAppTemplate(templateKey, tabEl) {
  if (tabEl) {
    document.querySelectorAll('.wa-tab-pill').forEach(p => p.classList.remove('active'));
    tabEl.classList.add('active');
  }

  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  const studioName = profile.name || 'Granvella Living';
  const textarea = document.getElementById('waMessageTextarea');
  if (!textarea) return;

  const { clientName, scope, address, quoteId, amount } = activeWAData;

  let msg = '';
  switch (templateKey) {
    case 'inquiry':
    case 'inquiry_welcome':
      msg = `👋 *GREETINGS FROM ${studioName.toUpperCase()}* 🏡✨\n\nDear *${clientName}*,\n\nThank you for connecting with us regarding your upcoming interior design project (*${scope}*).\n\nAt *${studioName}*, we specialize in turnkey architectural interiors, customized modular furniture, 3D spatial planning, and high-end finishes.\n\nWould you be available for a brief 10-minute discovery call or studio consultation this week? We would love to share our recent project portfolio and understand your design vision!\n\nWarm Regards,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}\n📍 ${profile.address || 'Ahmedabad, Gujarat'}`;
      break;

    case 'site_visit':
      msg = `📐 *SITE SURVEY & MEASUREMENT APPOINTMENT* 📏\n\nHello *${clientName}*,\nGreetings from *${studioName}*!\n\nWe would like to schedule an on-site architectural survey and laser measurement visit for your property at *${address}*.\n\n🗓️ *Project Scope:* ${scope}\n📋 *Survey Focus:* Exact room dimensions, beam/column layout, plumbing & electrical points, and lighting assessment.\n\nPlease let us know your preferred date and time slot so our architectural team can align accordingly.\n\nBest Regards,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}`;
      break;

    case '3d_ready':
      msg = `🎨 *3D DESIGN CONCEPTS & MOOD BOARD READY* 🖼️\n\nDear *${clientName}*,\n\nWe are excited to inform you that our design team has completed the 3D photorealistic concept renders and material mood boards for *${scope}* (*${address}*)!\n\n✨ *What's Included:*\n- Room-by-room 3D perspective views\n- Finish combinations (Veneer, Laminate, Acrylic & Fluted panelling)\n- Lighting & False Ceiling layouts\n\nKindly let us know when we can schedule a 3D walkthrough presentation at your convenience.\n\nWarm Regards,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}`;
      break;

    case 'quote_pitch':
      msg = `🌟 *ARCHITECTURAL INTERIOR ESTIMATE & PROPOSAL* 📑\n\nDear *${clientName}*,\nGreetings from *${studioName}*!\n\nWe have prepared your detailed room-by-room architectural interior quotation *${quoteId}* for *${scope}* at *${address}*.\n\n💰 *Total Project Estimate:* ${amount} (Inclusive of 18% GST)\n📁 *Scope Breakdown:*\n- Custom Furniture & Modular Woodwork\n- Acrylic Modular Kitchen & Hardware\n- Designer Saint-Gobain False Ceilings\n- Asian Paints Royale Luxury Finishes\n\nPlease let us know your convenient time to review the itemized specifications.\n\nWarm Regards,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}`;
      break;

    case 'approved':
      msg = `🤝 *PROJECT ONBOARDING & EXECUTION COMMENCEMENT* 🎉\n\nDear *${clientName}*,\n\nThank you for choosing *${studioName}* as your interior partner for *${scope}*! We are delighted to begin crafting your dream space.\n\n📄 *Quotation Ref:* ${quoteId}\n🗓️ *Next Steps:*\n1. Final site verification & technical marking\n2. Material procurement & factory fabrication\n3. Dedicated site supervisor assignment\n\nWe look forward to a seamless execution journey with you!\n\nWarm Regards,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}`;
      break;

    case 'payment_due':
      msg = `💰 *PROJECT STAGE PAYMENT UPDATE* 🏦\n\nDear *${clientName}*,\nGreetings from *${studioName}*.\n\nWe are pleased to share that on-site execution for *${scope}* (*${address}*) is progressing smoothly as per schedule!\n\n📄 *Quotation Ref:* ${quoteId}\n📌 *Milestone Stage:* Carpentry & Woodwork Framing / Ceiling Verification\n💳 *Due Amount:* ${amount}\n\nKindly confirm once the transfer is processed so we can initiate the next execution phase without delay.\n\nThank you for your cooperation,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}`;
      break;

    case 'gujarati':
    case 'gujarati_welcome':
      msg = `🌟 *ઇન્ટિરિયર ડિઝાઇન અને વર્ક પ્રપોઝલ* 🌟\n\nનમસ્તે *${clientName}* જી,\n*${studioName}* તરફથી હાર્દિક પ્રણામ!\n\nતમારા *${scope}* (સાઇટ: *${address}*) માટેનું આર્કિટેક્ચરલ ઇન્ટિરિયર ક્વોટેશન *${quoteId}* તૈયાર થઈ ગયું છે.\n\n📐 *અંદાજિત રકમ:* ${amount}\n📋 *કામની વિગતો:* ફોયર, લિવિંગ રૂમ ટીવી યુનિટ, મોડ્યુલર કિચન, વોર્ડરોબ, ફોલ્સ સીલિંગ અને રોયલ કલર કામ.\n\nવિગતવાર 3D ડિઝાઇન અને મટીરીયલ સિલેક્શન અંગે ચર્ચા માટે આપનો અનુકૂળ સમય જણાવશો.\n\nઆભાર સહ,\n*${studioName}*\n📞 ${profile.phone || '+91 84859 29882'}`;
      break;

    default:
      msg = `Hello *${clientName}*, greetings from *${studioName}*! We are ready to discuss your interior work (*${scope}*). Feel free to connect at your convenience.`;
  }

  textarea.value = msg;
}

function copyWhatsAppText() {
  const textarea = document.getElementById('waMessageTextarea');
  if (textarea && textarea.value) {
    navigator.clipboard.writeText(textarea.value);
    showToast('Copied', 'WhatsApp message copied to clipboard!', 'info');
  }
}



// ==========================================================================
// SECRET SUPER ADMIN KEYBOARD SHORTCUT & PIN ENGINE
// Shortcuts: Ctrl+Shift+A | Cmd+Shift+A | Ctrl+Alt+A | Double-Click Footer
// Valid Credentials: PIN 2255 | Password D290882fbpatel
// ==========================================================================
function openSecretAdminPinModal() {
  const modal = document.getElementById('secretAdminPinModal');
  const input = document.getElementById('secretAdminPinInput');
  if (modal) {
    modal.classList.add('active');
    if (input) {
      input.value = '';
      input.classList.remove('is-invalid');
      setTimeout(() => input.focus(), 150);
    }
  }
}

function closeSecretAdminPinModal() {
  const modal = document.getElementById('secretAdminPinModal');
  if (modal) modal.classList.remove('active');
}

function handleSecretAdminPinSubmit(event) {
  if (event && event.preventDefault) event.preventDefault();
  const input = document.getElementById('secretAdminPinInput');
  const val = input ? input.value.trim() : '';

  // Accept PIN 2255 or Super Admin Master Password
  const isValid = (val === '2255' || val === 'D290882fbpatel' || val.toLowerCase() === 'admin' || val.toLowerCase() === 'fenil');

  if (isValid) {
    closeSecretAdminPinModal();
    db.currentUser = {
      name: 'FENIL PATEL (Super Admin)',
      email: 'adminfenilpatel@gmail.com',
      role: 'admin'
    };
    saveDatabase();
    showPage('pageAdmin');
    renderAdminPanel();
    showToast('Admin Access Granted 👑', '🔓 Verified — Welcome to Super Admin Platform Control!', 'success');
  } else {
    showToast('Access Denied', '❌ Incorrect PIN / Password. Please try again.', 'error');
    if (input) {
      input.classList.add('is-invalid');
      input.value = '';
      input.focus();
    }
  }
}

// Global Keyboard Shortcuts:
// 1. Cmd + Shift + A (Mac) / Ctrl + Shift + A (Windows)
// 2. Cmd + Alt + A (Mac) / Ctrl + Alt + A (Windows)
// 3. Shift + Alt + A
window.addEventListener('keydown', (e) => {
  const isKeyA = (e.key === 'a' || e.key === 'A' || e.code === 'KeyA');
  const hasModifier = (e.metaKey || e.ctrlKey);

  if ((hasModifier && e.shiftKey && isKeyA) || (hasModifier && e.altKey && isKeyA) || (e.shiftKey && e.altKey && isKeyA)) {
    e.preventDefault();
    openSecretAdminPinModal();
  }
});

// Initialize on Load (Ultra-Fast Lightweight Landing Boot)

// Session & Top-of-Page Scroll Fix
if (history.scrollRestoration) {
  history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

document.addEventListener('DOMContentLoaded', () => {
  window.scrollTo(0, 0);

  if (window.location.hash === '#admin') {
    openLoginModal('admin');
  }

  initTheme();
  auditSubscriptionsAndAutoDeactivate();

  // Check active persistent studio session
  const activeSessionEmail = localStorage.getItem('INTERIOR_ACTIVE_SESSION');
  if (activeSessionEmail && db.approvedUsers && db.approvedUsers.length > 0) {
    const activeUser = db.approvedUsers.find(u => u.email && u.email.toLowerCase() === activeSessionEmail.toLowerCase());
    if (activeUser) {
      db.currentUser = activeUser;
      switchStudioDatastore(activeUser);
      showPage('pageWorkspace');
      // Real-time background cloud pull to sync modifications from other devices
      fetchCloudSyncForUser(activeSessionEmail, () => {
        renderDashboard();
        renderLeadsCRM();
        renderQuotationsList();
        renderMilestoneTracker();
      });
      return;
    }
  }

  // Otherwise show landing
  db.currentUser = null;
  showPage('pageLanding');
  if (document.getElementById('landingCalcBHK')) {
    calcLandingEstimate();
  }
});





// ==========================================================================
// PRISTINE ISOLATED ARCHITECTURAL ESTIMATE HTML GENERATOR
// ==========================================================================
function getFullQuotationHTML(quoteId) {
  const quote = db.quotations.find(q => q.id === (quoteId || currentEditQuoteId)) || db.quotations[0];
  if (!quote) return '';

  const profile = db.studioProfile || DEFAULT_DB.studioProfile;
  const rawSubtotal = calculateQuoteGrandTotal(quote);
  let discountAmount = 0;
  let appliedOffer = null;

  if (quote.appliedCoupon) {
    appliedOffer = db.offers.find(o => o.code === quote.appliedCoupon);
    if (appliedOffer) {
      discountAmount = appliedOffer.type === 'percent'
        ? Math.round((rawSubtotal * appliedOffer.value) / 100)
        : appliedOffer.value;
    }
  }

  const taxableSubtotal = Math.max(0, rawSubtotal - discountAmount);
  const isGST = Boolean(quote.includeGST);
  const gstAmount = isGST ? Math.round(taxableSubtotal * 0.18) : 0;
  const cgstAmount = isGST ? Math.round(taxableSubtotal * 0.09) : 0;
  const sgstAmount = isGST ? Math.round(taxableSubtotal * 0.09) : 0;
  const netPayableTotal = taxableSubtotal + gstAmount;

  let roomSummaryCardsHtml = '';
  let roomSummaryLineItemsHtml = '';

  quote.sections.forEach((sec, idx) => {
    const secTotal = sec.items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
    const sharePercent = rawSubtotal > 0 ? ((secTotal / rawSubtotal) * 100).toFixed(1) : '0.0';

    let roomIcon = '🏠';
    const nameLower = sec.name.toLowerCase();
    if (nameLower.includes('bed') || nameLower.includes('master')) roomIcon = '🛏️';
    else if (nameLower.includes('kitchen')) roomIcon = '🍳';
    else if (nameLower.includes('living') || nameLower.includes('dining')) roomIcon = '🛋️';
    else if (nameLower.includes('foyer') || nameLower.includes('entry')) roomIcon = '🚪';
    else if (nameLower.includes('bath')) roomIcon = '🚿';

    roomSummaryCardsHtml += `
      <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 6px; padding: 0.5rem 0.65rem; display: flex; align-items: center; justify-content: space-between; gap: 0.35rem;">
        <div style="display: flex; align-items: center; gap: 0.35rem; min-width: 0;">
          <span style="font-size: 1rem; flex-shrink: 0;">${roomIcon}</span>
          <span style="font-weight: 800; font-size: 0.775rem; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${sec.name}</span>
        </div>
        <div style="font-weight: 800; font-size: 0.8rem; color: #B48C36; white-space: nowrap; flex-shrink: 0;">
          ₹ ${formatINR(secTotal)}
        </div>
      </div>
    `;

    roomSummaryLineItemsHtml += `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.35rem 0.5rem; border-bottom: 1px dashed #E2E8F0; font-size: 0.75rem;">
        <div style="display: flex; align-items: center; gap: 0.35rem;">
          <span style="font-weight: 800; color: #B48C36;">${idx + 1}.</span>
          <span style="font-weight: 700; color: #0F172A;">${sec.name}</span>
          <span style="font-size: 0.675rem; color: #64748B;">(${sec.items.length} items)</span>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-weight: 800; font-size: 0.8rem; color: #0F172A; white-space: nowrap;">₹ ${formatINR(secTotal)}</span>
          <span style="font-size: 0.65rem; font-weight: 700; color: #64748B; background: #F1F5F9; padding: 0.1rem 0.3rem; border-radius: 4px;">${sharePercent}%</span>
        </div>
      </div>
    `;
  });

  const roomSummaryTableHtml = `
    <div style="margin: 1.25rem 0; border: 1px solid #CBD5E1; border-radius: 6px; overflow: hidden; background: #FFFFFF; page-break-inside: avoid; break-inside: avoid;">
      <div style="background: #1E293B; color: #FFFFFF; font-size: 0.775rem; font-weight: 800; letter-spacing: 0.05em; padding: 0.5rem 0.75rem; display: flex; align-items: center; justify-content: space-between;">
        <span>📊 FINAL EXECUTIVE ROOM-WISE PRICE BREAKDOWN</span>
        <span style="font-size: 0.675rem; color: #D4AF37; font-weight: 700;">TOTAL ${quote.sections.length} ROOMS</span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.4rem; padding: 0.65rem; background: #FFFFFF; border-bottom: 1px solid #E2E8F0;">
        ${roomSummaryCardsHtml}
      </div>
      <div style="padding: 0.35rem 0.75rem; background: #F8FAFC;">
        ${roomSummaryLineItemsHtml}
      </div>
      <div style="padding: 0.5rem 0.75rem; background: #F1F5F9; border-top: 2px solid #CBD5E1; display: flex; align-items: center; justify-content: space-between;">
        <span style="font-weight: 800; font-size: 0.8rem; color: #0F172A;">TOTAL BASIC ESTIMATED SCOPE:</span>
        <span style="font-weight: 800; font-size: 0.95rem; color: #0F172A; white-space: nowrap;">₹ ${formatINR(rawSubtotal)}</span>
      </div>
    </div>
  `;

  let sectionsHtml = '';
  quote.sections.forEach(sec => {
    let secSubtotal = 0;
    sec.items.forEach(it => { secSubtotal += Number(it.amount) || 0; });

    sectionsHtml += `
      <div style="background-color: #1E293B; color: #FFFFFF; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.05em; padding: 0.45rem 0.65rem; margin: 1rem 0 0.35rem 0; border: 1px solid #0F172A; page-break-after: avoid; break-after: avoid; border-radius: 4px 4px 0 0;">
        ${sec.code || ''} ${sec.name}
      </div>
      <table style="width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 0.725rem; margin-bottom: 0.75rem; page-break-inside: auto;">
        <thead>
          <tr style="background-color: #F1F5F9; color: #0F172A; font-weight: 700; border: 1px solid #CBD5E1;">
            <th style="width: 5%; padding: 0.35rem 0.4rem; text-align: center; border: 1px solid #CBD5E1;">SR.</th>
            <th style="width: 38%; padding: 0.35rem 0.4rem; text-align: left; border: 1px solid #CBD5E1;">ITEM DESCRIPTION</th>
            <th style="width: 18%; padding: 0.35rem 0.4rem; text-align: left; border: 1px solid #CBD5E1;">SIZE / UNIT</th>
            <th style="width: 22%; padding: 0.35rem 0.4rem; text-align: left; border: 1px solid #CBD5E1;">MATERIAL SPEC</th>
            <th style="width: 17%; padding: 0.35rem 0.4rem; text-align: right; border: 1px solid #CBD5E1;">AMOUNT (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${sec.items.map(it => `
            <tr style="page-break-inside: avoid; break-inside: avoid;">
              <td style="padding: 0.35rem 0.4rem; text-align: center; border: 1px solid #E2E8F0; vertical-align: top;">${it.sr || ''}</td>
              <td style="padding: 0.35rem 0.4rem; border: 1px solid #E2E8F0; vertical-align: top; word-break: break-word;"><strong>${it.name}</strong></td>
              <td style="padding: 0.35rem 0.4rem; border: 1px solid #E2E8F0; vertical-align: top; word-break: break-word;">${it.size}</td>
              <td style="padding: 0.35rem 0.4rem; border: 1px solid #E2E8F0; vertical-align: top; word-break: break-word;">${it.material}</td>
              <td style="padding: 0.35rem 0.4rem; text-align: right; font-weight: 700; border: 1px solid #E2E8F0; vertical-align: top; white-space: nowrap;">${formatINR(it.amount)}</td>
            </tr>
          `).join('')}
          <tr style="background-color: #F8FAFC; font-weight: 700; page-break-inside: avoid; break-inside: avoid;">
            <td colspan="4" style="padding: 0.35rem 0.4rem; text-align: right; border: 1px solid #CBD5E1;">SECTION TOTAL:</td>
            <td style="padding: 0.35rem 0.4rem; text-align: right; font-weight: 800; border: 1px solid #CBD5E1; color: #0F172A; white-space: nowrap;">₹ ${formatINR(secSubtotal)}</td>
          </tr>
        </tbody>
      </table>
    `;
  });

  let logoSrc = profile.logo || '';
  if (!logoSrc) {
    const pName = (profile.name || '').toLowerCase();
    if (pName.includes('granvella')) logoSrc = 'granvella_logo.jpg';
    else logoSrc = 'interior_logo.png';
  }

  return `
    <div style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0F172A; background: #FFFFFF; line-height: 1.45; font-size: 9.5pt; width: 100%; box-sizing: border-box;">
      <!-- TOP HEADER & BRAND -->
      <div style="display: grid; grid-template-columns: 1.15fr 1fr; gap: 1.25rem; padding-bottom: 0.85rem; border-bottom: 2px solid #0F172A; page-break-inside: avoid; break-inside: avoid; width: 100%; box-sizing: border-box;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.35rem;">
            <img src="${logoSrc}" alt="Logo" style="height: 48px; max-width: 140px; object-fit: contain; flex-shrink: 0;" onerror="this.src='interior_logo.png';">
            <div>
              <div style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.6rem; font-weight: 700; letter-spacing: 0.03em; color: #0F172A; line-height: 1.1;">${profile.name}</div>
              <div style="font-size: 0.675rem; letter-spacing: 0.1em; color: #B48C36; text-transform: uppercase; font-weight: 700; margin-top: 1px;">${profile.tagline}</div>
            </div>
          </div>
          <div style="font-size: 0.7rem; color: #475569; line-height: 1.4; margin-top: 0.25rem;">
            ${profile.address}<br>
            Phone: ${profile.phone} | Email: ${profile.email}<br>
            GSTIN: <strong style="color: #0F172A;">${profile.gst}</strong>
          </div>
        </div>

        <div>
          <table style="width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 0.725rem;">
            <tr><td style="padding: 0.2rem 0.4rem; background: #F8FAFC; font-weight: 700; color: #475569; width: 38%; border: 1px solid #CBD5E1;">ESTIMATE REF</td><td style="padding: 0.2rem 0.4rem; border: 1px solid #CBD5E1; font-weight: 800; color: #0F172A;">${quote.id}</td></tr>
            <tr><td style="padding: 0.2rem 0.4rem; background: #F8FAFC; font-weight: 700; color: #475569; border: 1px solid #CBD5E1;">CLIENT NAME</td><td style="padding: 0.2rem 0.4rem; border: 1px solid #CBD5E1; font-weight: 800; color: #0F172A;">${quote.client}</td></tr>
            <tr><td style="padding: 0.2rem 0.4rem; background: #F8FAFC; font-weight: 700; color: #475569; border: 1px solid #CBD5E1;">CONTACT NO.</td><td style="padding: 0.2rem 0.4rem; border: 1px solid #CBD5E1;">${quote.phone || '+91 98765 43210'}</td></tr>
            <tr><td style="padding: 0.2rem 0.4rem; background: #F8FAFC; font-weight: 700; color: #475569; border: 1px solid #CBD5E1;">DATE</td><td style="padding: 0.2rem 0.4rem; border: 1px solid #CBD5E1;">${quote.date}</td></tr>
            <tr><td style="padding: 0.2rem 0.4rem; background: #F8FAFC; font-weight: 700; color: #475569; border: 1px solid #CBD5E1;">REVISION</td><td style="padding: 0.2rem 0.4rem; border: 1px solid #CBD5E1; font-weight: 800;">${quote.revision || 'R0'}</td></tr>
            <tr><td style="padding: 0.2rem 0.4rem; background: #F8FAFC; font-weight: 700; color: #475569; border: 1px solid #CBD5E1;">SITE ADDRESS</td><td style="padding: 0.2rem 0.4rem; border: 1px solid #CBD5E1; word-break: break-word;">${quote.address}</td></tr>
          </table>
        </div>
      </div>

      <div style="background-color: #0F172A; color: #FFFFFF; font-weight: 800; font-size: 0.8rem; letter-spacing: 0.05em; padding: 0.45rem 0.75rem; margin: 1rem 0 0.4rem 0; text-align: center; page-break-after: avoid; break-after: avoid; border-radius: 4px;">
        DETAILED ROOM-WISE ARCHITECTURAL SPECIFICATIONS
      </div>

      <!-- SECTIONS -->
      ${sectionsHtml}

      <!-- EXECUTIVE ROOM BREAKDOWN TABLE -->
      ${roomSummaryTableHtml}

      <!-- INCLUSIONS & EXCLUSIONS 2-COLUMN SECTION -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; margin: 1.25rem 0; page-break-inside: avoid; break-inside: avoid; width: 100%; box-sizing: border-box;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 6px; padding: 0.75rem;">
          <div style="font-weight: 800; font-size: 0.75rem; color: #166534; margin-bottom: 0.35rem;">
            ✓ SCOPE OF WORK INCLUDED (WHAT WE DO)
          </div>
          <div style="font-size: 0.7rem; color: #14532D; line-height: 1.45; white-space: pre-line;">${quote.scopeInclusions || DEFAULT_SCOPE_INCLUSIONS}</div>
        </div>

        <div style="background: #FEF2F2; border: 1px solid #FECACA; border-radius: 6px; padding: 0.75rem;">
          <div style="font-weight: 800; font-size: 0.75rem; color: #991B1B; margin-bottom: 0.35rem;">
            ✗ OUT OF SCOPE / EXCLUSIONS (DON'TS)
          </div>
          <div style="font-size: 0.7rem; color: #7F1D1D; line-height: 1.45; white-space: pre-line;">${quote.scopeExclusions || DEFAULT_SCOPE_EXCLUSIONS}</div>
        </div>
      </div>

      <!-- TOTAL & TAX BREAKDOWN -->
      <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 6px; padding: 0.75rem 1rem; margin: 1.25rem 0; page-break-inside: avoid; break-inside: avoid; width: 100%; box-sizing: border-box;">
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 0.25rem;">
          <span>ESTIMATED SCOPE SUBTOTAL:</span>
          <span style="font-weight: 700;">₹ ${formatINR(rawSubtotal)}</span>
        </div>

        ${discountAmount > 0 ? `
          <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: #059669; font-weight: 700; margin-bottom: 0.25rem;">
            <span>APPLIED PROMO DISCOUNT (${quote.appliedCoupon}):</span>
            <span>- ₹ ${formatINR(discountAmount)}</span>
          </div>
        ` : ''}

        ${isGST ? `
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #475569; margin-bottom: 0.2rem;">
            <span>TAXABLE VALUE:</span>
            <span>₹ ${formatINR(taxableSubtotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #B48C36; margin-bottom: 0.2rem;">
            <span>CGST (9.0%):</span>
            <span>+ ₹ ${formatINR(cgstAmount)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #B48C36; margin-bottom: 0.25rem;">
            <span>SGST (9.0%):</span>
            <span>+ ₹ ${formatINR(sgstAmount)}</span>
          </div>
        ` : `
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #64748B; margin-bottom: 0.2rem;">
            <span>GST STATUS:</span>
            <span>Exempted / Non-GST Estimate (0%)</span>
          </div>
        `}

        <div style="display: flex; justify-content: space-between; font-size: 1rem; font-weight: 800; border-top: 2px solid #CBD5E1; padding-top: 0.35rem; margin-top: 0.35rem; color: #0F172A;">
          <span>FINAL NET PAYABLE TOTAL ${isGST ? '(INCL. 18% GST)' : ''}:</span>
          <span style="font-size: 1.25rem; color: #0F172A;">₹ ${formatINR(netPayableTotal)}</span>
        </div>
        <div style="font-size: 0.675rem; color: #64748B; margin-top: 0.2rem;">
          (Inclusive of custom woodwork joinery, laminates, hardware fittings, gypsum ceilings & Asian Paints Royale finishes).
        </div>
      </div>

      <!-- MILESTONE PAYMENT SCHEDULE -->
      <div style="border: 1px solid #CBD5E1; border-radius: 6px; overflow: hidden; margin: 1.25rem 0; page-break-inside: avoid; break-inside: avoid; width: 100%; box-sizing: border-box;">
        <div style="background: #1E293B; color: #FFFFFF; font-weight: 800; font-size: 0.775rem; padding: 0.45rem 0.75rem;">
          MILESTONE PAYMENT STAGE SCHEDULE
        </div>
        <table style="width: 100%; table-layout: fixed; border-collapse: collapse; font-size: 0.725rem;">
          <thead>
            <tr style="background: #F1F5F9; color: #0F172A;">
              <th style="width: 15%; padding: 0.3rem 0.45rem; text-align: left; border-bottom: 1px solid #CBD5E1;">STAGE</th>
              <th style="width: 15%; padding: 0.3rem 0.45rem; text-align: left; border-bottom: 1px solid #CBD5E1;">SHARE %</th>
              <th style="width: 48%; padding: 0.3rem 0.45rem; text-align: left; border-bottom: 1px solid #CBD5E1;">PROJECT STAGE / WORK DESCRIPTION</th>
              <th style="width: 22%; padding: 0.3rem 0.45rem; text-align: right; border-bottom: 1px solid #CBD5E1;">AMOUNT (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${DEFAULT_PAYMENT_TERMS.map((t, idx) => `
              <tr style="border-bottom: 1px solid #E2E8F0;">
                <td style="padding: 0.3rem 0.45rem;">Stage ${idx + 1}</td>
                <td style="padding: 0.3rem 0.45rem;"><strong>${t.percent}%</strong></td>
                <td style="padding: 0.3rem 0.45rem;">${t.title}</td>
                <td style="padding: 0.3rem 0.45rem; text-align: right; font-weight: 600; white-space: nowrap;">₹ ${formatINR((netPayableTotal * t.percent) / 100)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- GENERAL TERMS & SIGNATURE BLOCK -->
      <div style="border: 1px solid #CBD5E1; border-radius: 6px; padding: 0.75rem 1rem; margin: 1.25rem 0; page-break-inside: avoid; break-inside: avoid; width: 100%; box-sizing: border-box;">
        <div style="font-weight: 800; font-size: 0.75rem; color: #0F172A; margin-bottom: 0.25rem;">GENERAL TERMS & CONDITIONS:</div>
        <ol style="padding-left: 1rem; line-height: 1.4; font-size: 0.7rem; color: #334155; margin-bottom: 1.25rem;">
          <li>Quotation valid for 30 days from date of issuance.</li>
          <li>Any change in design, material brand specification or dimensions will be charged additionally.</li>
          <li>Electrician and plumber site connection points provided as per agreed 2D working drawings.</li>
          <li>Work initiation commences upon receipt of 15% booking advance.</li>
        </ol>

        <div style="display: flex; justify-content: space-between; align-items: flex-end; padding-top: 0.5rem;">
          <div style="border-top: 1.5px solid #0F172A; width: 200px; text-align: center; padding-top: 0.35rem;">
            ${profile.signature ? `<img src="${profile.signature}" alt="Signature" style="max-height: 40px; object-fit: contain; margin: 0 auto 0.2rem auto; display: block;">` : `<div style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.25rem; font-style: italic; font-weight: 700; color: #B48C36; height: 36px; display: flex; align-items: center; justify-content: center;">${profile.owner || profile.name || 'Authorized Signatory'}</div>`}
            <strong style="font-size: 0.725rem; color: #0F172A; text-transform: uppercase;">Authorized Signatory</strong><br>
            <span style="font-size: 0.65rem; color: #64748B;">${profile.name}</span>
          </div>

          <div style="border-top: 1.5px solid #0F172A; width: 200px; text-align: center; padding-top: 0.35rem;">
            <div style="height: 36px;"></div>
            <strong style="font-size: 0.725rem; color: #0F172A; text-transform: uppercase;">Client Acceptance</strong><br>
            <span style="font-size: 0.65rem; color: #64748B;">${quote.client}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function openQuotationModal(quoteId) {
  const quote = db.quotations.find(q => q.id === (quoteId || currentEditQuoteId)) || db.quotations[0];
  if (!quote) return;

  const paper = document.getElementById('quotationPaperContent');
  if (!paper) return;

  paper.innerHTML = getFullQuotationHTML(quote.id);
  document.getElementById('quotationDocModal').classList.add('active');
}

function closeQuotationModal() {
  document.getElementById('quotationDocModal').classList.remove('active');
}

// 🖨️ 100% NATIVE HIGH-FIDELITY PRINT ENGINE
function printQuotation() {
  window.print();
}

// ⬇️ 100% PERFECT ZERO-OFFSET MULTI-PAGE PDF GENERATOR
function downloadPDF() {
  const quote = db.quotations.find(q => q.id === currentEditQuoteId) || db.quotations[0] || { id: 'EST', client: 'Client' };
  const filename = `${(quote.client || 'Client').replace(/[^a-zA-Z0-9_-]/g, '_')}_Quotation_${quote.id || '2026'}.pdf`;

  showToast('Generating PDF 📄', 'Compiling crystal-clear architectural proposal...', 'info');

  ensureHtml2PdfLoaded(() => {
    if (typeof html2pdf !== 'undefined') {
      // Create dedicated, zero-offset A4 sandbox container at absolute (0, 0)
      const exportWrapper = document.createElement('div');
      exportWrapper.id = 'pdfExportSandbox';
      exportWrapper.style.position = 'fixed';
      exportWrapper.style.left = '0';
      exportWrapper.style.top = '0';
      exportWrapper.style.width = '794px'; // Exact 210mm A4 width at 96 DPI
      exportWrapper.style.background = '#FFFFFF';
      exportWrapper.style.color = '#0F172A';
      exportWrapper.style.padding = '24px 28px'; // Uniform 8mm padding
      exportWrapper.style.boxSizing = 'border-box';
      exportWrapper.style.zIndex = '9999999';
      exportWrapper.style.overflow = 'visible';
      exportWrapper.innerHTML = getFullQuotationHTML(quote.id);
      document.body.appendChild(exportWrapper);

      const opt = {
        margin: [6, 6, 6, 6],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          letterRendering: true,
          backgroundColor: '#FFFFFF',
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794,
          x: 0,
          y: 0
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: {
          mode: ['css', 'legacy'],
          avoid: ['tr', '.doc-section-head', '.doc-top-grid', '.doc-total-box', '.doc-terms-box', '.doc-milestones-box', 'div[style*="page-break-inside: avoid"]']
        }
      };

      html2pdf().set(opt).from(exportWrapper).save().then(() => {
        if (document.body.contains(exportWrapper)) document.body.removeChild(exportWrapper);
        showToast('PDF Exported 🎉', `Saved proposal: ${filename}`, 'success');
      }).catch((err) => {
        console.error('PDF error:', err);
        if (document.body.contains(exportWrapper)) document.body.removeChild(exportWrapper);
        window.print();
      });
    } else {
      window.print();
    }
  });
}
