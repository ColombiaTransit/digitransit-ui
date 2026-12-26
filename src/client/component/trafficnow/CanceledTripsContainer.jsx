import PropTypes from 'prop-types';
import { useLazyLoadQuery } from 'react-relay/hooks';
import CanceledTrips from './CanceledTrips';
import CanceledTripsForModeQuery from './queries/CanceledTripsForModeQuery';
import { sortRoutes, withRouteNames } from './utils';
import { useFilterContext } from './filters/FiltersContext';
import { useFavourites } from '../../hooks/FavouriteContext';
import { useConfigContext } from '../../hooks/ConfigContext';
import { filterCanceledRoutes } from './filters/filterUtils';

export default function CanceledTripsContainer({ mode, isMobile, dateTime }) {
  const { canceledTripsSummary } = useLazyLoadQuery(CanceledTripsForModeQuery, {
    mode: mode.toUpperCase(),
    runningTimeRanges: [{ start: dateTime, end: null }],
  });
  const favourites = useFavourites();
  const favRoutes = favourites.map(({ gtfsId }) => gtfsId);
  const { selectedFilters } = useFilterContext();
  const { feedIds } = useConfigContext();

  const filteredRoutes = filterCanceledRoutes(
    canceledTripsSummary.routes,
    selectedFilters,
    feedIds,
  );

  return (
    <CanceledTrips
      canceledRoutes={sortRoutes(
        withRouteNames(filteredRoutes),
        favRoutes,
        selectedFilters.entity?.gtfsId,
      )}
      mode={mode}
      isMobile={isMobile}
      dateTime={dateTime}
    />
  );
}
CanceledTripsContainer.propTypes = {
  mode: PropTypes.string.isRequired,
  isMobile: PropTypes.bool,
  dateTime: PropTypes.string.isRequired,
};
