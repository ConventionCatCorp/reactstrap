import { Container } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <Container className="bg-1 border">.container</Container>
      <Container className="bg-1 border" fluid="sm">
        .sm:container
      </Container>
      <Container className="bg-1 border" fluid="md">
        .md:container
      </Container>
      <Container className="bg-1 border" fluid="lg">
        .lg:container
      </Container>
      <Container className="bg-1 border" fluid="xl">
        .xl:container
      </Container>
      <Container className="bg-1 border" fluid="2xl">
        .2xl:container
      </Container>
      <Container className="bg-1 border" fluid>
        .container-fluid
      </Container>
    </>
  );
}

export default Example;
