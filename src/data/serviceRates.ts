export interface ServiceRateSpec {
  name: string;
  baseRate: number;
  unitLabel: string;
  includedCapacity: string;
  overageRule: string;
  acceptedItems: string;
}

export const SERVICE_RATES = {
  bulkyPickup: {
    name: 'Bulky Pickup',
    baseRate: 450,
    unitLabel: 'Per Trip (up to 50 kg / 2 items)',
    includedCapacity: 'Up to 50 kg total weight or 2 large household items + 2 loaders',
    overageRule: '₹8/kg above 50 kg',
    acceptedItems: 'Old furniture, mattresses, wooden crates, broken appliances, pruned branches',
  },
  recyclablePickup: {
    name: 'Recyclable Pickup',
    baseRate: 150,
    unitLabel: 'Per Pickup (up to 15 kg)',
    includedCapacity: 'Up to 15 kg segregated dry waste & small e-waste',
    overageRule: '₹0 extra above 15 kg (bonus civic points awarded)',
    acceptedItems: 'Newspapers, cardboard, clean plastic bottles, glass, metal tins, keyboards/cables',
  },
  apartmentBulk: {
    name: 'Apartment Bulk',
    baseRate: 900,
    unitLabel: 'Per Load (up to 100 kg)',
    includedCapacity: '100 kg segregated society/RWA bulk clearance',
    overageRule: '₹12/kg wet waste • ₹2/kg dry waste beyond 100 kg (BBMP BWG slab)',
    acceptedItems: 'Apartment association bulk dry waste, function/event waste, garden leaf litter',
  },
  premisesCleaning: {
    name: 'Premises Cleaning',
    baseRate: 1200,
    unitLabel: 'Per Session (up to 1,000 sq. ft.)',
    includedCapacity: '2-staff sanitisation team for 2 hours with eco-disinfectants',
    overageRule: '₹350 per extra 500 sq. ft. or additional hour',
    acceptedItems: 'Driveway/compound de-littering, garbage black-spot clearing, drain & bin-bay wash',
  },
  ecoSupplies: {
    name: 'Eco Supplies',
    baseRate: 350,
    unitLabel: 'Per Complete Kit (1 Set)',
    includedCapacity: '3 segregation bins/liners (Green, Blue, Red) + 5 kg compost cocopeat',
    overageRule: '₹300/kit for orders of 10 or more kits',
    acceptedItems: 'Home segregation starter kit, biodegradable liners, aerobic composting accelerator',
  },
} satisfies Record<string, ServiceRateSpec>;
