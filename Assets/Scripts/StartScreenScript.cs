using Thirdweb;
using UnityEngine;
using UnityEngine.SceneManagement;

public class StartScreenScript : MonoBehaviour
{
    public GameObject ConnectedState;
    public GameObject DisconnectedState;
    public GameObject StartGameState;
    public GameObject ClaimNFTState;
    public GameObject LoadingState;

    // Legacy Unity wallet flow only. The web homepage handles its own sign-in.
    private const string NftAddress = "0xf64a54dBe974cd18271812dEF269700C33F1C6f7";
    private const string TokenId = "0";
    private string address;
    private Contract contract;
    private Contract AccessContract => contract ?? (contract = ThirdwebManager.Instance.SDK.GetContract(NftAddress));

    void Start()
    {
        DisconnectWallet();
    }

    public void StartGame()
    {
        SceneManager.LoadScene("GameScene");
    }

    // Keep public callback names intact for serialized Unity events.
    public async void ConnectWallet()
    {
        address = await ThirdwebManager.Instance.SDK.wallet.Connect();
        ConnectedState.SetActive(true);
        DisconnectedState.SetActive(false);
        WalletNFTBalance();
    }

    public void DisconnectWallet()
    {
        ConnectedState.SetActive(false);
        DisconnectedState.SetActive(true);
        StartGameState.SetActive(false);
        ClaimNFTState.SetActive(false);
        LoadingState.SetActive(false);
    }

    public async void WalletNFTBalance()
    {
        var balance = await AccessContract.ERC1155.BalanceOf(address, TokenId);
        bool hasAccess = int.Parse(balance) > 0;
        StartGameState.SetActive(hasAccess);
        ClaimNFTState.SetActive(!hasAccess);
    }

    public async void ClaimNFT()
    {
        ClaimNFTState.SetActive(false);
        LoadingState.SetActive(true);
        bool claimed = false;
        try
        {
            var result = await AccessContract.ERC1155.Claim(TokenId, 1);
            claimed = result.isSuccessful();
            if (claimed)
                WalletNFTBalance();
            else
                Debug.LogWarning("Failed to claim NFT.");
        }
        catch (System.Exception error)
        {
            Debug.LogException(error);
        }
        finally
        {
            LoadingState.SetActive(false);
            ClaimNFTState.SetActive(!claimed);
        }
    }
}
