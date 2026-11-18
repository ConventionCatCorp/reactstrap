import { ButtonCheck } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <div className="vstack gap-3">
      <div className="hstack gap-2">
        <ButtonCheck defaultChecked>Checked</ButtonCheck>
        <ButtonCheck>Checkbox</ButtonCheck>
        <ButtonCheck disabled>Disabled</ButtonCheck>
      </div>
      <div className="hstack gap-2">
        {['Left', 'Middle', 'Right'].map((label, i) => (
          <ButtonCheck
            key={label}
            type="radio"
            name="button-check-radio"
            color="primary"
            variant="solid"
            defaultChecked={i === 0}
          >
            {label}
          </ButtonCheck>
        ))}
      </div>
    </div>
  );
}

export default Example;
