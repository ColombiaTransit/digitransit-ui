import { screen } from '@testing-library/react';
import { allowA11y } from '@digitransit-ui/test-utils';
import { renderWithProviders } from '../../../helpers/mock-providers';
import TaxiLinkContainer from '../../../../../src/client/component/itinerary/TaxiLinkContainer';

describe('<TaxiLinkContainer />', () => {
  it('links to the info page when the operator has no booking url', () => {
    allowA11y([
      {
        rule: 'link-name',
        selector: '.link-to-e-scooter-operator a',
        reason: 'HSL markup: the external link icon has no text',
      },
    ]);
    renderWithProviders(
      <TaxiLinkContainer
        operatorName="Taxis de Montería"
        infoUrl="https://www.monteria.gov.co"
        bookingUrl={null}
        icon="icon_taxi-external"
      />,
    );
    const links = screen.getAllByRole('link');
    expect(links[0].getAttribute('href')).toBe('https://www.monteria.gov.co');
    expect(links[0].textContent).toContain('Taxis de Montería');
  });

  it('renders nothing without any url', () => {
    const { container } = renderWithProviders(
      <TaxiLinkContainer operatorName="Taxi" bookingUrl={null} icon="icon_taxi-external" />,
    );
    expect(container.querySelector('a')).toBeNull();
  });
});
