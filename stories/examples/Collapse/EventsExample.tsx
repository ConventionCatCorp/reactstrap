import { useState } from 'react';
import {
  Collapse,
  Button,
  CardBody,
  Card,
} from '@conventioncatcorp/reactstrap';

function Example() {
  const [collapse, setCollapse] = useState(false);
  const [status, setStatus] = useState('Closed');

  const onEntered = () => setStatus('Opened');
  const onExited = () => setStatus('Closed');
  const toggle = () => {
    setStatus(collapse ? 'Closing...' : 'Opening...');
    setCollapse(!collapse);
  };

  return (
    <div>
      <Button color="primary" onClick={toggle} style={{ marginBottom: '1rem' }}>
        Toggle
      </Button>
      <h5>Current state: {status}</h5>
      <Collapse isOpen={collapse} onEntered={onEntered} onExited={onExited}>
        <Card>
          <CardBody>
            Anim pariatur cliche reprehenderit, enim eiusmod high life accusamus
            terry richardson ad squid. Nihil anim keffiyeh helvetica, craft beer
            labore wes anderson cred nesciunt sapiente ea proident.
          </CardBody>
        </Card>
      </Collapse>
    </div>
  );
}

export default Example;
