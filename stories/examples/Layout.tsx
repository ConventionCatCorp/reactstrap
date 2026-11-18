import { Container, Row, Col } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Container>
      <Row>
        <Col className="bg-1 border">.col</Col>
      </Row>
      <Row>
        <Col className="bg-1 border">.col</Col>
        <Col className="bg-1 border">.col</Col>
        <Col className="bg-1 border">.col</Col>
        <Col className="bg-1 border">.col</Col>
      </Row>
      <Row>
        <Col className="bg-1 border" xs="3">
          .col-3
        </Col>
        <Col className="bg-1 border" xs="auto">
          .col-auto - variable width content
        </Col>
        <Col className="bg-1 border" xs="3">
          .col-3
        </Col>
      </Row>
      <Row>
        <Col className="bg-1 border" xs="6">
          .col-6
        </Col>
        <Col className="bg-1 border" xs="6">
          .col-6
        </Col>
      </Row>
      <Row>
        <Col className="bg-1 border" xs="6" sm="4">
          .col-6 .sm:col-4
        </Col>
        <Col className="bg-1 border" xs="6" sm="4">
          .col-6 .sm:col-4
        </Col>
        <Col className="bg-1 border" sm="4">
          .sm:col-4
        </Col>
      </Row>
      <Row>
        <Col className="bg-1 border" sm={{ size: 6, order: 2, offset: 1 }}>
          .sm:col-6 .sm:order-2 .sm:offset-1
        </Col>
      </Row>
      <Row>
        <Col className="bg-1 border" sm="12" md={{ size: 6, offset: 3 }}>
          .sm:col-12 .md:col-6 .md:offset-3
        </Col>
      </Row>
      <Row>
        <Col className="bg-1 border" sm={{ size: 'auto', offset: 1 }}>
          .sm:col-auto .sm:offset-1
        </Col>
        <Col className="bg-1 border" sm={{ size: 'auto', offset: 1 }}>
          .sm:col-auto .sm:offset-1
        </Col>
      </Row>
    </Container>
  );
}

export default Example;
