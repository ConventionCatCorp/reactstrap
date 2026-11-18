import { Badge, Prose } from '@conventioncatcorp/reactstrap';

function Example() {
  return (
    <Prose tag="article">
      <h2>Release notes</h2>
      <p>
        Prose styles plain HTML: headings, paragraphs, <a href="#x">links</a>,{' '}
        <code>code</code>, lists and quotes get sensible spacing.
      </p>
      <ul>
        <li>No classes needed on the content</li>
        <li>Good for CMS or Markdown output</li>
      </ul>
      <blockquote>Typography should get out of the way.</blockquote>
      <Prose not>
        <p>
          This block opts out with <code>not</code>.{' '}
          <Badge color="info">.not-prose</Badge>
        </p>
      </Prose>
    </Prose>
  );
}

export default Example;
