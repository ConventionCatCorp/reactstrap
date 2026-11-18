import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Button,
  InputGroup,
  Menu,
  MenuList,
  MenuToggle,
  MenuItem,
  Input,
} from '..';
import {
  testForChildrenInComponent,
  testForCustomClass,
  testForCustomTag,
  testForDefaultClass,
  testForDefaultTag,
} from '../testUtils';

describe('InputGroup', () => {
  it('should render with "div" tag', () => {
    testForDefaultTag(InputGroup, 'div');
  });

  it('should render children', () => {
    testForChildrenInComponent(InputGroup);
  });

  it('should render with "input-group" class', () => {
    testForDefaultClass(InputGroup, 'input-group');
  });

  it('should render with "input-group-${size}" class when size is passed', () => {
    render(<InputGroup size="lg">Yo!</InputGroup>);

    expect(screen.getByText(/yo!/i)).toHaveClass('input-group-lg');
  });

  it('should render additional classes', () => {
    testForCustomClass(InputGroup);
  });

  it('should render custom tag', () => {
    testForCustomTag(InputGroup);
  });

  it('should give buttons and menu toggles .input-group-btn', () => {
    render(
      <InputGroup>
        <Button>Go</Button>
        <Input />
        <Menu isOpen toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem>Test</MenuItem>
            <Button>Nested</Button>
          </MenuList>
        </Menu>
      </InputGroup>,
    );
    expect(screen.getByText('Go')).toHaveClass('input-group-btn');
    expect(screen.getByText('Toggle')).toHaveClass('input-group-btn');
    // Buttons inside the menu are not input-group buttons.
    expect(screen.getByText('Nested')).not.toHaveClass('input-group-btn');
  });

  it('should render the menu as a direct child (no wrapper)', () => {
    render(
      <InputGroup data-testid="group">
        <Input />
        <Menu isOpen toggle={() => {}}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem>Test</MenuItem>
          </MenuList>
        </Menu>
      </InputGroup>,
    );
    const children = [...screen.getByTestId('group').children];
    expect(children).toHaveLength(3);
    expect(children[0]).toHaveClass('form-control');
    expect(children[1]).toHaveClass('btn', 'show');
    expect(children[2]).toHaveClass('menu', 'show');
  });

  it('should close the menu when the input is clicked', async () => {
    const toggle = vi.fn();
    render(
      <InputGroup>
        <Input />
        <Menu isOpen toggle={toggle}>
          <MenuToggle>Toggle</MenuToggle>
          <MenuList>
            <MenuItem>Test</MenuItem>
          </MenuList>
        </Menu>
      </InputGroup>,
    );

    expect(toggle).not.toHaveBeenCalled();
    await userEvent
      .setup()
      .click(document.querySelector('input.form-control')!);
    expect(toggle).toHaveBeenCalledTimes(1);
  });
});
