import React, { useEffect, useRef } from 'react'
import { useInView } from 'react-intersection-observer'
import CountUp from 'react-countup'
import statisticsData from '../../data/statistics.json'

const StatisticsSection: React.FC = () => {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: true,
  })

  return (
    <div className="dg-statistics-section bg-flat1 pb120 pt120 tilt3d" ref={ref}>
      <div className="container">
        <div className="row justify-content-center t-ctr">
          {statisticsData.statistics.slice(0, 2).map((stat) => (
            <div key={stat.id} className="col-lg-4 col-sm-6">
              <div className="statistics">
                <div
                  data-tilt
                  data-tilt-max="20"
                  data-tilt-speed="1000"
                  className="statistics-img"
                >
                  <img src={stat.icon} alt={stat.label} className="img-fluid" />
                </div>
                <div className="statnumb">
                  {inView && (
                    <>
                      <CountUp end={stat.value} duration={2.5} />
                      <span>{stat.suffix}</span>
                    </>
                  )}
                  {!inView && (
                    <>
                      <span>{stat.value}</span>
                      <span>{stat.suffix}</span>
                    </>
                  )}
                  <p>{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="row small t-ctr">
          {statisticsData.statistics.slice(2).map((stat) => (
            <div key={stat.id} className="col-lg-3 col-sm-6">
              <div className="statistics">
                <div
                  data-tilt
                  data-tilt-max="20"
                  data-tilt-speed="1000"
                  className="statistics-img"
                >
                  <img src={stat.icon} alt={stat.label} className="img-fluid" />
                </div>
                <div className="statnumb counter-number">
                  {inView && (
                    <>
                      <CountUp end={stat.value} duration={2.5} />
                      <span>{stat.suffix}</span>
                    </>
                  )}
                  {!inView && (
                    <>
                      <span>{stat.value}</span>
                      <span>{stat.suffix}</span>
                    </>
                  )}
                  <p>{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default StatisticsSection

