import {
  FormAdorn,
  FormAdornIcon,
  FormAdornText,
  FormFeedback,
  FormField,
  Input,
  Label,
} from '@conventioncatcorp/reactstrap';

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
  </svg>
);

function Example() {
  return (
    <div className="vstack gap-3">
      <FormField>
        <Label for="adorn1">Search</Label>
        <FormAdorn>
          <FormAdornIcon>
            <SearchIcon />
          </FormAdornIcon>
          <Input ghost id="adorn1" type="search" placeholder="Search…" />
        </FormAdorn>
      </FormField>
      <FormField>
        <Label for="adorn2">Price</Label>
        <FormAdorn bsSize="lg">
          <FormAdornText>$</FormAdornText>
          <Input ghost id="adorn2" type="number" placeholder="0.00" />
        </FormAdorn>
      </FormField>
      <FormField>
        <Label for="adorn3">Weight (adornment at the end, invalid)</Label>
        <FormAdorn end>
          <FormAdornText>kg</FormAdornText>
          <Input ghost id="adorn3" type="number" invalid defaultValue="-1" />
        </FormAdorn>
        <FormFeedback>Must be positive.</FormFeedback>
      </FormField>
    </div>
  );
}

export default Example;
