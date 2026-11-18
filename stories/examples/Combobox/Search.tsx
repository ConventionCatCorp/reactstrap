import { Combobox, ComboboxItem } from '@conventioncatcorp/reactstrap';

const cities = ['Berlin', 'Köln', 'München', 'Zürich', 'Genève', 'Montréal'];

function Example() {
  return (
    <div style={{ maxWidth: 320 }}>
      <Combobox
        search={{ placeholder: 'Search cities…', normalize: true }}
        placeholder="City"
        aria-label="City"
        noResults="No matching city"
      >
        {cities.map((city) => (
          <ComboboxItem key={city} value={city}>
            {city}
          </ComboboxItem>
        ))}
      </Combobox>
    </div>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`search` filters options by their text (`textValue` overrides it); `normalize` ignores diacritics, so "zur" finds Zürich.',
    },
  },
};
