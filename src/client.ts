import { Accounts } from './accounts';
import { Auth } from './auth';
import { ChannelingOperationTypes } from './channelingOperationTypes';
import { Conversions } from './conversions';
import { Customer } from './customer';
import { Faker } from './faker';
import { Payins } from './payins';
import { Payout } from './payout';
import { Quotation } from './quotation';
import { Ramps } from './ramps';
import { Savings } from './savings';
import { components, Config } from './types';
import { Users } from './users';
import { Webhook } from './webhook';

/**
 * The Client class is the main entry point for interacting with the various services.
 *
 * It provides access to the Users, Accounts, Quotation, Ramps, Webhook, and Savings services.
 * Each service is instantiated with the same configuration object, which is passed to the Client constructor.
 *
 * @example
 * const client = new Client(config);
 * const users = client.users;
 * const accounts = client.accounts;
 * // etc.
 *
 * @property {Users} users - Provides access to user-related operations.
 * @property {Accounts} accounts - Provides access to account-related operations.
 * @property {Quotation} quotation - Provides access to quotation-related operations.
 * @property {Ramps} ramps - Provides access to ramp-related operations.
 * @property {Webhook} webhook - Provides access to webhook-related operations.
 * @property {Savings} savings - Provides access to savings-related operations.
 * @property {Customer} customer - Provides access to customer-related operations.
 * @property {Payout} payout - Provides access to payout-related operations.
 * @property {Payins} payins - Provides access to payin-related operations.
 * @property {Conversions} conversions - Provides access to conversion-related operations.
 * @property {ChannelingOperationTypes} channelingOperationTypes - Lists the channeling operation types.
 * @property {Faker} faker - Simulates cash-in and cash-out in the sandbox.
 */
export class Client {
  private config: Config;
  public users: Users;
  public accounts: Accounts;
  public quotation: Quotation;
  public ramps: Ramps;
  public webhook: Webhook;
  public savings: Savings;
  public customer: Customer;
  public payout: Payout;
  public payins: Payins;
  public conversions: Conversions;
  public channelingOperationTypes: ChannelingOperationTypes;
  public faker: Faker;
  private auth: Auth;

  /**
   * Creates a new Client instance.
   *
   * @param {Config} input - The configuration object. This is passed to all service instances.
   */
  constructor(input: Config) {
    this.config = input;
    this.users = new Users(this.config);
    this.accounts = new Accounts(this.config);
    this.quotation = new Quotation(this.config);
    this.ramps = new Ramps(this.config);
    this.webhook = new Webhook(this.config);
    this.savings = new Savings(this.config);
    this.customer = new Customer(this.config);
    this.payout = new Payout(this.config);
    this.payins = new Payins(this.config);
    this.conversions = new Conversions(this.config);
    this.channelingOperationTypes = new ChannelingOperationTypes(this.config);
    this.faker = new Faker(this.config);
    this.auth = new Auth(this.config);
  }

  /**
   * Logs out and drops the cached access token.
   *
   * The token is shared by every client in the process, so this logs all of them out; the next call
   * logs in again with the stored credentials. The API revokes the user's session, so other processes
   * using the same credentials get 401 until they log in again. The token is dropped whatever the API
   * answers, including errors and timeouts, which still reach the caller.
   *
   * @returns The logout response, or `undefined` when there was no valid token and no request was sent.
   */
  public async logout(): Promise<components['schemas']['LogoutResponseDto'] | undefined> {
    return this.auth.logout();
  }
}
