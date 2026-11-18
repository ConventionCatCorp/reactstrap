import { Navbar, NavbarBrand } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <>
      <Navbar color="black" className="my-2" data-bs-theme="dark">
        <NavbarBrand href="/">
          <img
            src="/logo-white.svg"
            alt="logo"
            style={{ height: 40, width: 40 }}
          />
        </NavbarBrand>
      </Navbar>
      <Navbar color="secondary" className="my-2" data-bs-theme="dark">
        <NavbarBrand href="/">Reactstrap</NavbarBrand>
      </Navbar>
      <Navbar color="black" className="my-2" data-bs-theme="dark">
        <NavbarBrand href="/">
          <img
            src="/logo-white.svg"
            alt="logo"
            style={{ height: 40, width: 40 }}
          />
          Reactstrap
        </NavbarBrand>
      </Navbar>
    </>
  );
}

export default Example;

Example.parameters = {
  docs: {
    description: {
      story:
        '`NavbarBrand` can be applied to most elements, be it text or images or both images and text.',
    },
  },
};
