import * as dotenv from "dotenv";
import Joi from "joi";

dotenv.config({ quiet: true });

type AppConfig = {
  HTTP_PORT: number;
};

const appConfigValidationSchema = Joi.object<AppConfig>({
  HTTP_PORT: Joi.number().port().empty("").default(3000),
}).unknown();

const { error, value } = appConfigValidationSchema.validate(process.env, { abortEarly: false });

if (error) {
  throw new Error(`Invalid environment config: ${error.message}`);
}

export const appConfig: AppConfig = {
  HTTP_PORT: value.HTTP_PORT,
};
