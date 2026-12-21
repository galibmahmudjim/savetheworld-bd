
import { TbPointFilled } from "react-icons/tb";
import "../../home.css"
const CountryBanned = () => {
      return (
            <div className="sub more mt-0">

                  <div className="ulHome">
                        <div className="checkmarks">  <TbPointFilled size={25} />
                              <p className="w-[90%]">Bangladesh was the first country to ban plastic shopping bags in 2002.

                              </p>
                        </div>
                        <div className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">Thailand (2020)</p></div>
                        <div className="checkmarks">  <TbPointFilled />
                              <p className="w-[90%]">India (2022)
                              </p>
                        </div>

                  </div>
            </div >
      )
}

export default CountryBanned;