using UnityEngine;

public class TriggerScript : MonoBehaviour
{
    public GameLogicScript GameLogic;
    private int playerLayer;

    void Start()
    {
        playerLayer = LayerMask.NameToLayer("Player");
        GameLogic = GameObject.FindGameObjectWithTag("GameLogic").GetComponent<GameLogicScript>();
    }

    private void OnTriggerEnter2D(Collider2D collision)
    {
        if (collision.gameObject.layer == playerLayer)
            GameLogic.addScore(1);
    }
}
