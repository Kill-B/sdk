import { Accounts } from '../../accounts';
import { AccountKycProfile, CreateAccountInput } from '../../types';

const config = {
  testEnv: true,
  credentials: { email: 'test@test.com', password: 'test-password' },
};

describe('Accounts.create', () => {
  it('should POST the person owner nationality and kycProfile to api/v2/accounts', async () => {
    const accounts = new Accounts(config);
    jest.spyOn(accounts as any, 'authenticateCheck').mockResolvedValue(undefined);
    const postSpy = jest.spyOn((accounts as any).api, 'post').mockResolvedValue({ data: { id: 'account-1' } });

    const kycProfile: AccountKycProfile = { isPep: false, sourceOfFunds: 'EMPLOYMENT' };
    const body: CreateAccountInput = {
      type: 'PSE',
      userId: 'user-1',
      data: {
        firstName: 'John',
        lastName: 'Doe',
        nationality: 'CO',
        kycProfile,
        email: 'john.doe@example.com',
        phone: '+576015555555',
        accountNumber: '1234567890',
        bankCode: '0001',
        type: 'savings',
        countryCode: 'CO',
        document: { type: 'NUIP', number: '123456789', issuedCountryCode: 'CO' },
      },
    };

    const result = await accounts.create(body);

    expect(postSpy).toHaveBeenCalledWith('api/v2/accounts', body);
    expect((postSpy.mock.calls[0]?.[1] as CreateAccountInput).data).toMatchObject({ nationality: 'CO', kycProfile });
    expect(result).toEqual({ id: 'account-1' });
  });
});
