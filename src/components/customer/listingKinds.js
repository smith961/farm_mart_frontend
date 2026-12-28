export const listingKinds = [
  { value: 'livestock', label: 'Livestock' },
  { value: 'produce', label: 'Farm produce' },
];

export const produceUnits = [
  { value: 'kg', label: 'Kilogram (kg)', singular: 'kg', plural: 'kg' },
  { value: 'crate', label: 'Crate', singular: 'crate', plural: 'crates' },
  { value: 'bunch', label: 'Bunch', singular: 'bunch', plural: 'bunches' },
  { value: 'bag', label: 'Bag', singular: 'bag', plural: 'bags' },
  { value: 'basket', label: 'Basket', singular: 'basket', plural: 'baskets' },
  { value: 'dozen', label: 'Dozen', singular: 'dozen', plural: 'dozen' },
  { value: 'item', label: 'Item', singular: 'item', plural: 'items' },
];

export function listingUnit(value) {
  return produceUnits.find(({ value: unit }) => unit === value) || { singular: 'animal', plural: 'animals' };
}

export function availableQuantity(listing) {
  const unit = listingUnit(listing.unit);
  return `${listing.quantity} ${Number(listing.quantity) === 1 ? unit.singular : unit.plural} available`;
}
