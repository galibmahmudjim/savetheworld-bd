import { TbPointFilled } from "react-icons/tb";
import "../../home.css"
const Humanhealth = () => {
      return (
            <div className="sub more">

                  <div className="ulHome mt-0">
                        <div className="checkmarks">
                              <TbPointFilled />
                              <p className="w-[90%]">Over 10,000 chemicals are used in plastic production, including 2,400 potentially toxic.</p>
                        </div>
                        <div className="checkmarks">
                              <TbPointFilled />
                              <p className="w-[90%]">Hazardous chemicals consumed via plastic packaging remain in our bodies.</p>
                        </div>
                        <div className="checkmarks">
                              <TbPointFilled />
                              <p className="w-[90%]">Scientists have found microplastics in 114 marine species, and around one-third of these end up on our plates.</p>
                        </div>
                        <div className="checkmarks">
                              <TbPointFilled />
                              <p className="w-[90%]">The microplastics entering the human body via direct exposure through ingestion or inhalation can lead to an array of health problems including cancer, cardiovascular diseases, inflammatory bowel disease, diabetes, rheumatoid arthritis, chronic inflammation, autoimmune conditions, neurodegenerative diseases, and stroke.</p>
                        </div>

                  </div>


            </div >
      )
}

export default Humanhealth;