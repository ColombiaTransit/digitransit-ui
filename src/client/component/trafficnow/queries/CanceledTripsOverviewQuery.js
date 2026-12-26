import { graphql } from 'react-relay';

export default graphql`
  query CanceledTripsOverviewQuery(
    $runningTimeRanges: [OffsetDateTimeRangeInput!]
    $fetchBus: Boolean!
    $fetchTram: Boolean!
    $fetchRail: Boolean!
    $fetchSubway: Boolean!
    $fetchFerry: Boolean!
    $fetchAirplane: Boolean!
  ) {
    bus: canceledTripsSummary(
      filters: { include: { modes: [BUS], runningTimeRanges: $runningTimeRanges } }
    ) @include(if: $fetchBus) {
      routes {
        cancellationCount
        route {
          gtfsId
          shortName
          longName
        }
        patterns {
          pattern {
            code
          }
        }
      }
    }

    tram: canceledTripsSummary(
      filters: { include: { modes: [TRAM], runningTimeRanges: $runningTimeRanges } }
    ) @include(if: $fetchTram) {
      routes {
        cancellationCount
        route {
          gtfsId
          shortName
          longName
        }
        patterns {
          pattern {
            code
          }
        }
      }
    }

    rail: canceledTripsSummary(
      filters: { include: { modes: [RAIL], runningTimeRanges: $runningTimeRanges } }
    ) @include(if: $fetchRail) {
      routes {
        cancellationCount
        route {
          gtfsId
          shortName
          longName
        }
        patterns {
          pattern {
            code
          }
        }
      }
    }

    subway: canceledTripsSummary(
      filters: { include: { modes: [SUBWAY], runningTimeRanges: $runningTimeRanges } }
    ) @include(if: $fetchSubway) {
      routes {
        cancellationCount
        route {
          gtfsId
          shortName
          longName
        }
        patterns {
          pattern {
            code
          }
        }
      }
    }

    ferry: canceledTripsSummary(
      filters: { include: { modes: [FERRY], runningTimeRanges: $runningTimeRanges } }
    ) @include(if: $fetchFerry) {
      routes {
        cancellationCount
        route {
          gtfsId
          shortName
          longName
        }
        patterns {
          pattern {
            code
          }
        }
      }
    }

    airplane: canceledTripsSummary(
      filters: { include: { modes: [AIRPLANE], runningTimeRanges: $runningTimeRanges } }
    ) @include(if: $fetchAirplane) {
      routes {
        cancellationCount
        route {
          gtfsId
          shortName
          longName
        }
        patterns {
          pattern {
            code
          }
        }
      }
    }
  }
`;
