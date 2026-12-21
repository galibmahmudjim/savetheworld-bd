import "../../home.css"
import { TbPointFilled } from "react-icons/tb";
const CovidPlastic = () => {
      return (
            <div className="sub more">
                  <p> The pandemic has created a new plastic problem with a huge impact on human health.
                  </p>
                  <p>
                        Life of plastics: Global
                  </p>
                  <ul className="ulHome">
                        <li className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">Around 14500 tons of PW were disposed of/month (according to ESDO)


                              </p>
                        </li>
                        <li className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">Dhaka city alone: disposed of 3039 tons of hand gloves, 1592 tons of medical masks and 900 tons of hand sanitizer bottles.

                              </p></li>
                        <li className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">During COVID, the burning of plastic was increased to avoid contamination: which impacted the environment.

                              </p>
                        </li>
                        <li className="checkmarks">  <TbPointFilled /><div className="w-[90%]">China & Japan around 14.8 million/day

                        </div></li>
                  </ul>
                  <p>
                        Corona-related plastics in BD
                  </p>
                  <ul className="ulHome">
                        <li className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">Around 1.5 million masks are used every day in Bangladesh.

                              </p>
                        </li>
                        <li className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">Around 500,000 gloves are used every day in Bangladesh.

                              </p></li>
                        <li className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">Around 1.5 million masks are used every day in Bangladesh.

                              </p>
                        </li>
                        <li className="checkmarks">  <TbPointFilled /><p className="w-[90%]">Around 500,000 gloves are used every day in Bangladesh.

                        </p></li>
                  </ul>

            </div >
      )
}

export default CovidPlastic;